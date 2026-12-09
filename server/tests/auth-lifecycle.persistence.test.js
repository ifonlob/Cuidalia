import { randomBytes } from 'node:crypto'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'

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
afterEach(() => vi.restoreAllMocks())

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

function logoutWithAuthorization(loginSession, authorization) {
  const post = request(app).post('/api/auth/logout').set('Origin', origin)
    .set('Cookie', loginSession.cookie).set('X-CSRF-Token', loginSession.csrfToken)
  if (authorization) post.set('Authorization', authorization)
  return post.send({ sessionId: loginSession.sessionId })
}

function expiredAccess(user, sessionId) {
  const now = Math.floor(Date.now() / 1000)
  return jwt.sign(
    { sub: String(user._id), sid: sessionId, iat: now - 120, exp: now - 60 },
    jwtConfig.secret,
    { algorithm: 'HS256', issuer: 'cuidalia-api', audience: 'cuidalia-api' },
  )
}

function recover(cookie) {
  return request(app).get('/api/auth/csrf').set('Cookie', cookie)
}

function refresh(session, csrfToken = session.csrfToken) {
  return request(app).post('/api/auth/refresh').set('Origin', origin).set('Cookie', session.cookie)
    .set('X-CSRF-Token', csrfToken)
}

it.each(['coordinador', 'cuidador'])('conserva CSRF e identidad durante el ciclo real de renovación de %s', async (role) => {
  const active = await login(await createUser(userData({ role })))
  const identity = await me(active).expect(200)
  const recovered = await recover(active.cookie).expect(200)
  expect(recovered.body).toEqual({ csrfToken: active.csrfToken, sessionId: active.sessionId })
  const before = await AuthSession.findById(active.sessionId).select('+csrfToken').lean()

  const renewed = await refresh(active, recovered.body.csrfToken).expect(200)
  expect(Object.keys(renewed.body)).toEqual(['accessToken'])
  const [header] = renewed.headers['set-cookie']
  const cookie = header.split(';')[0]
  expect(cookie === active.cookie).toBe(false)
  expect(header).toContain(`Expires=${before.expiresAt.toUTCString()}`)
  const stored = await AuthSession.findById(active.sessionId).select('+csrfToken').lean()
  expect(stored.expiresAt).toEqual(before.expiresAt)
  expect(stored.csrfToken === before.csrfToken).toBe(true)
  expect(stored.consumedRefreshHashes).toEqual([before.currentRefreshHash])
  expect(stored.currentRefreshHash === hashRefreshToken(cookie.split('=')[1])).toBe(true)
  expect((await recover(cookie).expect(200)).body).toEqual(recovered.body)
  const rotated = { ...active, accessToken: renewed.body.accessToken, cookie }
  expect((await me(rotated).expect(200)).body).toEqual(identity.body)

  await logout(rotated).expect(204)
  const revoked = await AuthSession.findById(active.sessionId).lean()
  expect(revoked.revocationReason).toBe('logout')
  expect(revoked.revokedAt).toBeInstanceOf(Date)
  for (const credentials of [active, rotated]) {
    expect((await me(credentials).expect(401)).body.error.code).toBe('SESSION_REVOKED')
    const denied = await refresh(credentials).expect(401)
    expect(denied.body.error.code).toBe('SESSION_REVOKED')
    expect(denied.headers['set-cookie']).toBeUndefined()
  }
})

it.each([
  ['sin access', undefined],
  ['con un access caducado', 'expired'],
])('logout %s revoca la sesión y bloquea las credenciales anteriores', async (_case, mode) => {
  const user = await createUser(userData())
  const active = await login(user)
  const other = await login(user)

  expect((await me(active)).status).toBe(200)

  let authorization
  if (mode === 'expired') {
    const token = expiredAccess(user, active.sessionId)
    expect(jwt.decode(token).exp).toBeLessThan(Math.floor(Date.now() / 1000))
    authorization = `Bearer ${token}`
  }

  const closed = await logoutWithAuthorization(active, authorization)
  expect(closed.status).toBe(204)
  expect(closed.text).toBe('')
  expect(closed.headers['cache-control']).toBe('no-store')
  expect(closed.headers['set-cookie']).toEqual([
    expect.stringContaining('refreshToken=; Path=/api/auth; Expires=Thu, 01 Jan 1970'),
  ])

  const revokedAccess = await me(active)
  expect(revokedAccess.status).toBe(401)
  expect(revokedAccess.body.error.code).toBe('SESSION_REVOKED')

  if (mode === 'expired') {
    const expiredDenied = await request(app).get('/api/auth/me')
      .set('Authorization', authorization)
    expect(expiredDenied.status).toBe(401)
    expect(expiredDenied.body.error.code).toBe('SESSION_REVOKED')
  }

  const revokedRefresh = await refresh(active)
  expect(revokedRefresh.status).toBe(401)
  expect(revokedRefresh.body.error.code).toBe('SESSION_REVOKED')
  expect(revokedRefresh.headers['set-cookie']).toBeUndefined()

  expect((await me(other)).status).toBe(200)
})

it.each(['respuesta descartada', 'firma fallida'])('recupera CSRF y revoca al repetir tras %s', async (failure) => {
  const active = await login(await createUser(userData()))
  const before = await AuthSession.findById(active.sessionId).lean()
  if (failure === 'firma fallida') {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(jwt, 'sign').mockImplementationOnce(() => { throw new Error('Fallo de firma ficticio.') })
    const failed = await refresh(active).expect(500)
    expect(failed.headers['set-cookie']).toBeUndefined()
    expect(failed.body.error.code).toBe('INTERNAL_ERROR')
  } else {
    // El cliente no conserva ninguna credencial de la respuesta exitosa.
    await refresh(active).expect(200)
  }

  const rotated = await AuthSession.findById(active.sessionId).lean()
  expect(rotated.consumedRefreshHashes).toEqual([before.currentRefreshHash])
  expect(rotated.currentRefreshHash === before.currentRefreshHash).toBe(false)
  expect(rotated.revokedAt).toBeNull()
  const recovered = await recover(active.cookie).expect(200)
  expect(recovered.body).toEqual({ csrfToken: active.csrfToken, sessionId: active.sessionId })
  expect(await AuthSession.findById(active.sessionId).lean()).toEqual(rotated)
  const reused = await refresh(active, recovered.body.csrfToken).expect(401)
  expect(reused.body.error.code).toBe('REFRESH_TOKEN_REUSED')
  expect(reused.headers['set-cookie']).toBeUndefined()
  const revoked = await AuthSession.findById(active.sessionId).lean()
  expect(revoked.revocationReason).toBe('refresh_reuse')
  expect(revoked.consumedRefreshHashes).toEqual(rotated.consumedRefreshHashes)
  expect(revoked.currentRefreshHash === rotated.currentRefreshHash).toBe(true)
  await recover(active.cookie).expect(401)
})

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
