import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'

import { createApp } from '../src/app.js'
import { connectDB, disconnectDB } from '../src/config/db.js'
import AuthSession from '../src/models/AuthSession.js'
import User from '../src/models/User.js'
import { createUser } from '../src/services/users.js'
import { verifyAccessToken } from '../src/utils/verifyAccessToken.js'
import { hashRefreshToken } from '../src/utils/refreshToken.js'
import { DEMO_PASSWORD, userData } from './helpers/persistence-fixtures.js'
import { clearCollections, connectTestDatabase, disconnectTestDatabase } from './helpers/test-database.js'

const origin = 'https://cuidalia.example'
const jwtConfig = { secret: randomBytes(32) }
const email = 'ana@cuidalia.example'
let app

beforeAll(() => connectTestDatabase('be2_login'))
afterAll(disconnectTestDatabase)
beforeEach(async () => {
  await clearCollections(AuthSession, User)
  app = createApp({ jwtConfig, securityConfig: { publicOrigin: origin, trustProxy: false } })
})

function post(credentials, requestOrigin = origin, clientHeader = 'web') {
  return request(app).post('/api/auth/login').set('Origin', requestOrigin)
    .set('X-Cuidalia-Client', clientHeader).send(credentials)
}

it.each(['coordinador', 'cuidador'])('persiste la sesión real y devuelve solo el DTO para %s', async (role) => {
  const user = await createUser(userData({ role }))
  const response = await post({ email: ` ${email.toUpperCase()} `, password: DEMO_PASSWORD }).expect(200)
  const { accessToken, csrfToken, sessionId } = response.body
  expect(response.body).toEqual({ accessToken, csrfToken, sessionId, user: {
    id: String(user._id), companyId: String(user.companyId), email, name: user.name, role,
  } })
  const [cookie] = response.headers['set-cookie']
  const refresh = cookie.match(/^refreshToken=([\w-]{43});/)?.[1]
  expect(refresh).toBeDefined()
  const session = await AuthSession.findById(sessionId).select('+csrfToken').lean()
  expect(session).toMatchObject({ userId: user._id, currentRefreshHash: hashRefreshToken(refresh), csrfToken, revokedAt: null, consumedRefreshHashes: [] })
  expect(JSON.stringify(session)).not.toContain(refresh)
  expect(response.text).not.toContain(refresh)
  expect(cookie).toContain(`Expires=${session.expiresAt.toUTCString()}`)
  expect(cookie.split('; ')).toEqual(expect.arrayContaining(['HttpOnly', 'SameSite=Lax', 'Path=/api/auth']))
  expect(response.headers['cache-control']).toBe('no-store')
  expect(verifyAccessToken(accessToken, jwtConfig)).toMatchObject({ sub: String(user._id), sid: sessionId })
})

it('rechaza origen o cabecera incorrectos sin crear sesiones', async () => {
  await createUser(userData())
  const credentials = { email, password: DEMO_PASSWORD }
  for (const [res, code] of [
    [await post(credentials, 'https://otro.example'), 'ORIGIN_NOT_ALLOWED'],
    [await post(credentials, origin, 'otro'), 'CLIENT_HEADER_REQUIRED'],
  ]) {
    expect(res.status).toBe(403)
    expect(res.body.error.code).toBe(code)
    expect(res.headers['cache-control']).toBe('no-store')
    expect(res.headers['set-cookie']).toBeUndefined()
  }
  expect(await AuthSession.countDocuments()).toBe(0)
})

it('no distingue credenciales incorrectas de cuenta ausente o inactiva', async () => {
  await createUser(userData())
  await createUser(userData({ email: 'inactiva@cuidalia.example', isActive: false }))
  const responses = await Promise.all([
    post({ email, password: 'incorrecta' }),
    post({ email: 'ausente@cuidalia.example', password: DEMO_PASSWORD }),
    post({ email: 'inactiva@cuidalia.example', password: DEMO_PASSWORD }),
  ])
  for (const response of responses) {
    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('INVALID_CREDENTIALS')
    expect(response.body).toEqual(responses[0].body)
    expect(response.headers['cache-control']).toBe('no-store')
    expect(response.headers['set-cookie']).toBeUndefined()
  }
  expect(await AuthSession.countDocuments()).toBe(0)
})

it('cuenta solo 401 por email normalizado y reinicia tras un éxito', async () => {
  await createUser(userData())
  const wrong = { email: ` ${email.toUpperCase()} `, password: 'incorrecta' }
  await post({ email, password: [] }).expect(400)
  for (let i = 0; i < 9; i++) await post(wrong).expect(401)
  const database = mongoose.connection.name
  await disconnectDB()
  try {
    const unavailable = await post({ email, password: DEMO_PASSWORD }).expect(503)
    expect(unavailable.body.error.code).toBe('SERVICE_UNAVAILABLE')
    expect(unavailable.headers['cache-control']).toBe('no-store')
    expect(unavailable.headers['set-cookie']).toBeUndefined()
  } finally {
    const baseUri = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(/\/+$/, '')
    await connectDB(`${baseUri}/${database}`)
  }
  expect(await AuthSession.countDocuments()).toBe(0)
  await post({ email, password: DEMO_PASSWORD }).expect(200)
  for (let i = 0; i < 10; i++) await post(wrong).expect(401)
  const blocked = await post({ email, password: DEMO_PASSWORD }).expect(429)
  expect(blocked.body.error.code).toBe('RATE_LIMIT_EXCEEDED')
  expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0)
  expect(blocked.headers['set-cookie']).toBeUndefined()
  await post({ email: 'otra@cuidalia.example', password: 'incorrecta' }).expect(401)
}, 25000)

it('limita por IP aunque cambie el email', async () => {
  for (let i = 0; i < 50; i++) await post({ email: `otro${i}@cuidalia.example`, password: [] }).expect(400)
  const blocked = await post({ email, password: [] }).expect(429)
  expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0)
})
