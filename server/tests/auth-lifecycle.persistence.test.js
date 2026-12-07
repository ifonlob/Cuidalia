import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'

import { createApp } from '../src/app.js'
import { connectDB, disconnectDB } from '../src/config/db.js'
import AuthSession from '../src/models/AuthSession.js'
import User from '../src/models/User.js'
import { createUser } from '../src/services/users.js'
import { hashRefreshToken } from '../src/utils/refreshToken.js'
import { verifyAccessToken } from '../src/utils/verifyAccessToken.js'
import { DEMO_PASSWORD, userData } from './helpers/persistence-fixtures.js'
import { clearCollections, connectTestDatabase, disconnectTestDatabase } from './helpers/test-database.js'

const origin = 'https://cuidalia.example'
const jwtConfig = { secret: randomBytes(32) }
let app

beforeAll(() => connectTestDatabase('be5_lifecycle'))
afterAll(disconnectTestDatabase)
beforeEach(async () => {
  await clearCollections(AuthSession, User)
  app = createApp({ securityConfig: { publicOrigin: origin, trustProxy: false }, jwtConfig })
})

async function login(user) {
  const { body, headers } = await request(app).post('/api/auth/login')
    .set('Origin', origin).set('X-Cuidalia-Client', 'web')
    .send({ email: user.email, password: DEMO_PASSWORD }).expect(200)
  expect(headers['cache-control']).toBe('no-store')
  const [cookie] = headers['set-cookie']
  const [pair] = cookie.split(';')
  const refresh = pair.match(/^refreshToken=([\w-]{43})$/)?.[1]
  expect(refresh).toBeDefined()
  const session = await AuthSession.findById(body.sessionId).select('+csrfToken').lean()
  expect(session).toMatchObject({
    userId: user._id, currentRefreshHash: hashRefreshToken(refresh), csrfToken: body.csrfToken, revokedAt: null,
  })
  expect(JSON.stringify(body)).not.toContain(refresh)
  const claims = verifyAccessToken(body.accessToken, jwtConfig)
  expect(claims).toMatchObject({ sub: String(user._id), sid: body.sessionId })
  return { ...body, cookie: pair, claims }
}

function me(loginSession) {
  return request(app).get('/api/auth/me').set('Authorization', `Bearer ${loginSession.accessToken}`)
}

function logout(loginSession, { cookie = loginSession.cookie, csrfToken = loginSession.csrfToken } = {}) {
  return request(app).post('/api/auth/logout').set('Origin', origin).set('Cookie', cookie)
    .set('X-CSRF-Token', csrfToken).send({ sessionId: loginSession.sessionId })
}

it.each(['coordinador', 'cuidador'])('login → /me → logout revoca solo la sesión cerrada de %s', async (role) => {
  const user = await createUser(userData({ role }))
  const active = await login(user)
  const other = await login(user)
  const identity = await me(active).expect(200)
  expect(identity.body).toEqual({ user: {
    id: String(user._id), name: user.name, email: user.email, role, companyId: String(user.companyId),
  } })
  expect(identity.headers['cache-control']).toBe('no-store')

  const closed = await logout(active).expect(204)
  expect(closed.headers['set-cookie']).toEqual([expect.stringContaining('refreshToken=; Path=/api/auth; Expires=Thu, 01 Jan 1970')])
  const revoked = await AuthSession.findById(active.sessionId).lean()
  expect(revoked.revokedAt).toBeInstanceOf(Date)
  expect(revoked.revocationReason).toBe('logout')
  expect((await AuthSession.findById(other.sessionId).lean()).revokedAt).toBeNull()
  expect(active.claims.exp).toBeGreaterThan(Math.floor(Date.now() / 1000))
  const denied = await me(active).expect(401)
  expect(denied.body).toEqual({ error: { code: 'SESSION_REVOKED', message: expect.any(String) } })
  await me(other).expect(200)
  await logout(active).expect(204)
  expect(await AuthSession.findById(active.sessionId).lean()).toEqual(revoked)
})

it('un logout pendiente de A no puede modificar la sesión ni la cookie de B', async () => {
  const user = await createUser(userData())
  const first = await login(user)
  const second = await login(user)
  const before = await AuthSession.find().sort({ _id: 1 }).lean()
  const mismatch = await logout(first, { cookie: second.cookie }).expect(409)
  expect(mismatch.body).toEqual({ error: { code: 'SESSION_MISMATCH', message: expect.any(String) } })
  expect(mismatch.headers['set-cookie']).toBeUndefined()
  const csrfRejected = await logout(second, { csrfToken: first.csrfToken }).expect(403)
  expect(csrfRejected.body.error.code).toBe('CSRF_INVALID')
  expect(csrfRejected.headers['set-cookie']).toBeUndefined()
  expect(await AuthSession.find().sort({ _id: 1 }).lean()).toEqual(before)
  await me(first).expect(200)
  await me(second).expect(200)
})

it('sin conexión, /me y logout fallan sin simular autenticación o cierre', async () => {
  const active = await login(await createUser(userData()))
  const database = mongoose.connection.name
  const base = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(/\/+$/, '')
  await disconnectDB()
  try {
    for (const response of [await me(active), await logout(active)]) {
      expect(response.status).toBe(503)
      expect(response.body).toEqual({ error: { code: 'SERVICE_UNAVAILABLE', message: expect.any(String) } })
      expect(response.headers['cache-control']).toBe('no-store')
      expect(response.headers['set-cookie']).toBeUndefined()
    }
  } finally {
    await connectDB(`${base}/${database}`)
  }
  expect((await AuthSession.findById(active.sessionId).lean()).revokedAt).toBeNull()
  await me(active).expect(200)
}, 20000)
