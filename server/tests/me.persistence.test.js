import { randomBytes } from 'node:crypto'
import express from 'express'
import jwt from 'jsonwebtoken'
import mongoose, { Types } from 'mongoose'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'

import { createApp } from '../src/app.js'
import { connectDB, disconnectDB } from '../src/config/db.js'
import { createAuthenticate } from '../src/middlewares/authenticate.js'
import { requireRole } from '../src/middlewares/requireRole.js'
import AuthSession from '../src/models/AuthSession.js'
import User from '../src/models/User.js'
import { createSession, findSessionById } from '../src/services/sessions.js'
import { createUser, findUserById } from '../src/services/users.js'
import { DEMO_PASSWORD, sessionData, userData } from './helpers/persistence-fixtures.js'
import { clearCollections, connectTestDatabase, disconnectTestDatabase } from './helpers/test-database.js'

const origin = 'https://cuidalia.example'
const config = { secret: randomBytes(32) }
let app
let now

beforeAll(() => connectTestDatabase('be3_me'))
afterAll(disconnectTestDatabase)
beforeEach(async () => {
  await clearCollections(AuthSession, User)
  // El reloj de la app va por delante del de MongoDB para probar fechas vencidas sin carreras con el TTL.
  now = Date.now() + 60_000
  vi.spyOn(Date, 'now').mockReturnValue(now)
  app = createApp({ securityConfig: { publicOrigin: origin, trustProxy: false }, jwtConfig: config })
})
afterEach(() => vi.restoreAllMocks())

function sign(userId, sessionId, overrides = {}, secret = config.secret) {
  const iat = Math.floor(now / 1000) - 30
  return jwt.sign({ sub: String(userId), sid: String(sessionId), iat, exp: iat + 90, ...overrides }, secret, {
    algorithm: 'HS256', issuer: 'cuidalia-api', audience: 'cuidalia-api',
  })
}

function me(token) {
  return request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`)
}

async function fixture() {
  const user = await createUser(userData())
  const session = await createSession(sessionData({ userId: user._id }))
  return { user, session }
}

function expectRejection(response, code, status = 401) {
  expect(response.status).toBe(status)
  expect(response.headers['cache-control']).toBe('no-store')
  expect(response.body).toEqual({ error: { code, message: expect.any(String) } })
}

it.each(['coordinador', 'cuidador'])('acepta el access del login real y devuelve el rol actual para %s', async (role) => {
  const user = await createUser(userData({ role: role === 'coordinador' ? 'cuidador' : 'coordinador' }))
  const login = await request(app).post('/api/auth/login').set('Origin', origin).set('X-Cuidalia-Client', 'web')
    .send({ email: user.email, password: DEMO_PASSWORD }).expect(200)
  await User.updateOne({ _id: user._id }, { $set: { role } })

  const response = await me(login.body.accessToken).expect(200)
  expect(response.headers['cache-control']).toBe('no-store')
  expect(response.body).toEqual({ user: {
    id: String(user._id), name: user.name, email: user.email, role, companyId: String(user.companyId),
  } })
})

it('rechaza la ausencia de bearer, la firma y los claims inválidos antes de leer', async () => {
  const findSession = vi.spyOn(AuthSession, 'findById')
  const findUser = vi.spyOn(User, 'findById')
  const userId = new Types.ObjectId()
  const sessionId = new Types.ObjectId()
  expectRejection(await request(app).get('/api/auth/me').set('Cookie', 'refreshToken=ficticio'), 'ACCESS_TOKEN_MISSING')
  expectRejection(await me(sign(userId, sessionId, {}, randomBytes(32))), 'ACCESS_TOKEN_INVALID')
  expectRejection(await me(sign(userId, sessionId, { sid: 'no-es-objectid' })), 'ACCESS_TOKEN_INVALID')
  expect(findSession).not.toHaveBeenCalled()
  expect(findUser).not.toHaveBeenCalled()
})

it.each([
  ['ausente', 'SESSION_INVALID'],
  ['de otro usuario', 'SESSION_INVALID'],
  ['caducada y revocada', 'SESSION_EXPIRED'],
  ['revocada', 'SESSION_REVOKED'],
  ['sin usuario', 'SESSION_INVALID'],
  ['con usuario inactivo', 'SESSION_INVALID'],
  ['activa con usuario activo', 'ACCESS_TOKEN_EXPIRED'],
])('respeta la precedencia con access vencido y sesión %s', async (state, code) => {
  const { user, session } = await fixture()
  if (state === 'ausente') await AuthSession.deleteOne({ _id: session._id })
  if (state === 'de otro usuario') await AuthSession.updateOne({ _id: session._id }, { userId: new Types.ObjectId() })
  if (state === 'caducada y revocada') {
    await AuthSession.updateOne({ _id: session._id }, { expiresAt: new Date(now), revokedAt: new Date(now - 1) })
  }
  if (state === 'revocada') await AuthSession.updateOne({ _id: session._id }, { revokedAt: new Date(now) })
  if (state === 'sin usuario') await User.deleteOne({ _id: user._id })
  if (state === 'con usuario inactivo') await User.updateOne({ _id: user._id }, { isActive: false })

  expectRejection(await me(sign(user._id, session._id, { exp: Math.floor(now / 1000) })), code)
})

it('autoriza por rol persistido y no deja identidad en rechazos de autenticación', async () => {
  const { user, session } = await fixture()
  const testApp = express()
  const observeIdentity = vi.fn()
  testApp.use((req, res, next) => {
    res.on('finish', () => observeIdentity(req.user, req.auth))
    next()
  })
  testApp.post('/protected/:role', express.json(), createAuthenticate({ config, findSessionById, findUserById }),
    requireRole('coordinador'), (_req, res) => res.status(204).end())
  const post = () => request(testApp).post('/protected/coordinador?role=coordinador')
    .set('X-Role', 'coordinador').send({ role: 'coordinador' })
  expectRejection(await post(), 'ACCESS_TOKEN_MISSING')
  expect(observeIdentity).toHaveBeenLastCalledWith(undefined, undefined)

  const token = sign(user._id, session._id)
  expectRejection(await post().set('Authorization', `Bearer ${token}`), 'INSUFFICIENT_ROLE', 403)
  await User.updateOne({ _id: user._id }, { role: 'coordinador' })
  await post().set('Authorization', `Bearer ${token}`).expect(204)
  expect(observeIdentity).toHaveBeenLastCalledWith(expect.objectContaining({ role: 'coordinador' }), { sessionId: String(session._id) })
})

it('devuelve 503, no 401, cuando la conexión real se cierra', async () => {
  const { user, session } = await fixture()
  const database = mongoose.connection.name
  const base = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(/\/+$/, '')
  await disconnectDB()
  try {
    for (const read of [() => findSessionById(session._id), () => findUserById(user._id)]) {
      await expect(read()).rejects.toBeInstanceOf(mongoose.mongo.MongoNotConnectedError)
    }
    expectRejection(await me(sign(user._id, session._id)), 'SERVICE_UNAVAILABLE', 503)
  } finally {
    await connectDB(`${base}/${database}`)
  }
}, 20000)
