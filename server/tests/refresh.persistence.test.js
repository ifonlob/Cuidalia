import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'

import { createApp } from '../src/app.js'
import { connectDB, disconnectDB } from '../src/config/db.js'
import AuthSession from '../src/models/AuthSession.js'
import User from '../src/models/User.js'
import { createSession } from '../src/services/sessions.js'
import { createUser } from '../src/services/users.js'
import { generateCsrfToken } from '../src/utils/csrfToken.js'
import { generateRefreshToken, hashRefreshToken } from '../src/utils/refreshToken.js'
import { consumedHashes, sessionData, userData } from './helpers/persistence-fixtures.js'
import { clearCollections, connectTestDatabase, disconnectTestDatabase } from './helpers/test-database.js'

const origin = 'https://cuidalia.example'
const config = { secret: randomBytes(32) }
let app
beforeAll(() => connectTestDatabase('be4_refresh'))
afterAll(disconnectTestDatabase)
beforeEach(async () => {
  await clearCollections(AuthSession, User)
  app = createApp({ securityConfig: { publicOrigin: origin, trustProxy: false }, jwtConfig: config })
})
afterEach(() => vi.restoreAllMocks())

async function fixture(history = []) {
  const user = await createUser(userData())
  const token = generateRefreshToken()
  const hash = hashRefreshToken(token)
  const csrfToken = generateCsrfToken()
  const session = await createSession(sessionData({ userId: user._id, currentRefreshHash: hash, csrfToken }))
  if (history.length) await AuthSession.updateOne({ _id: session._id }, { consumedRefreshHashes: history })
  return { ...session, cookie: `refreshToken=${token}`, hash, csrfToken }
}

function renew(session, cookie = session.cookie) {
  return request(app).post('/api/auth/refresh').set('Origin', origin).set('Cookie', cookie)
    .set('X-CSRF-Token', session.csrfToken)
}

function logout(session) {
  return request(app).post('/api/auth/logout').set('Origin', origin).set('Cookie', session.cookie)
    .set('X-CSRF-Token', session.csrfToken).send({ sessionId: String(session._id) })
}

function reject(response, status, code) {
  expect(response.status).toBe(status)
  expect(response.body.error.code).toBe(code)
  expect(response.headers['set-cookie']).toBeUndefined()
}

function newCookie(response) {
  expect(response.status).toBe(200)
  const [cookie] = response.headers['set-cookie']
  return cookie.split(';')[0]
}

async function expectRevokedCredentials(response, session) {
  const cookie = newCookie(response)
  reject(await request(app).get('/api/auth/me').set('Authorization', `Bearer ${response.body.accessToken}`), 401, 'SESSION_REVOKED')
  reject(await renew(session, cookie), 401, 'SESSION_REVOKED')
}

async function interleave(firstRequest, whilePaused, stage = 'before') {
  const entered = Promise.withResolvers()
  const resume = Promise.withResolvers()
  const original = AuthSession.findOneAndUpdate.bind(AuthSession)
  // Solo se pausa la primera consulta; ambas operaciones siguen ejecutándose en MongoDB.
  vi.spyOn(AuthSession, 'findOneAndUpdate').mockImplementationOnce((...args) => {
    const query = original(...args)
    const lean = query.lean.bind(query)
    query.lean = async () => {
      if (stage === 'after') {
        const result = await lean()
        entered.resolve()
        await resume.promise
        return result
      }
      entered.resolve()
      await resume.promise
      return lean()
    }
    return query
  })

  const first = firstRequest.then((response) => response)
  let second
  try {
    await Promise.race([entered.promise, first.then(() => {
      throw new Error('La petición terminó sin ejecutar la rotación.')
    })])
    second = await whilePaused()
  } finally {
    resume.resolve()
    await first
  }
  return [await first, second]
}

it('solo un refresh concurrente consume la misma huella; el otro revoca por reutilización', async () => {
  const session = await fixture()
  const [loser, winner] = await interleave(renew(session), () => renew(session))
  reject(loser, 401, 'REFRESH_TOKEN_REUSED')
  const stored = await AuthSession.findById(session._id).lean()
  expect(stored.consumedRefreshHashes).toEqual([session.hash])
  expect(stored.currentRefreshHash === hashRefreshToken(newCookie(winner).split('=')[1])).toBe(true)
  expect(stored.revocationReason).toBe('refresh_reuse')
  expect(stored.revokedAt).toBeInstanceOf(Date)
  expect(stored.expiresAt).toEqual(session.expiresAt)
  await expectRevokedCredentials(winner, session)
})

it('si logout se aplica primero, la renovación en curso no cambia las huellas', async () => {
  const session = await fixture()
  const [refresh, closed] = await interleave(renew(session), () => logout(session))
  expect(closed.status).toBe(204)
  reject(refresh, 401, 'SESSION_REVOKED')
  const stored = await AuthSession.findById(session._id).lean()
  expect(stored.currentRefreshHash === session.hash).toBe(true)
  expect(stored.consumedRefreshHashes).toEqual([])
  expect(stored.revocationReason).toBe('logout')
})

it('si refresh escribe primero, logout por la huella consumida invalida la respuesta tardía', async () => {
  const session = await fixture()
  const [late, closed] = await interleave(renew(session), () => logout(session), 'after')
  expect(closed.status).toBe(204)
  const stored = await AuthSession.findById(session._id).lean()
  expect(stored.revocationReason).toBe('logout')
  expect(stored.consumedRefreshHashes).toEqual([session.hash])
  expect(stored.currentRefreshHash === hashRefreshToken(newCookie(late).split('=')[1])).toBe(true)
  await expectRevokedCredentials(late, session)
  expect(await AuthSession.findById(session._id).lean()).toEqual(stored)
})

it('dos solicitudes en la rotación 2.048 no desbordan ni recortan el historial', async () => {
  const history = consumedHashes(2047)
  const session = await fixture(history)
  const [loser, winner] = await interleave(renew(session), () => renew(session))
  reject(loser, 401, 'REFRESH_TOKEN_REUSED')
  const stored = await AuthSession.findById(session._id).lean()
  expect(stored.consumedRefreshHashes).toEqual([...history, session.hash])
  expect(stored.revocationReason).toBe('refresh_reuse')
  await expectRevokedCredentials(winner, session)
})

it('dos solicitudes tras la rotación 2.048 solo confirman una revocación por límite', async () => {
  const history = consumedHashes(2047)
  const session = await fixture(history)
  const accepted = await renew(session)
  const cookie = newCookie(accepted)
  const [loser, winner] = await interleave(renew(session, cookie), () => renew(session, cookie))
  reject(winner, 401, 'SESSION_ROTATION_LIMIT_REACHED')
  reject(loser, 401, 'SESSION_REVOKED')
  const stored = await AuthSession.findById(session._id).lean()
  expect(stored.revocationReason).toBe('rotation_limit')
  expect(stored.consumedRefreshHashes).toEqual([...history, session.hash])
  expect(stored.currentRefreshHash === hashRefreshToken(cookie.split('=')[1])).toBe(true)
  await expectRevokedCredentials(accepted, session)
})

it('CSRF inválido y cuota agotada no revocan una huella consumida', async () => {
  const session = await fixture()
  let cookie = session.cookie
  const invalid = await renew(session).set('X-CSRF-Token', 'incorrecto')
  reject(invalid, 403, 'CSRF_INVALID')
  for (let rotation = 0; rotation < 10; rotation++) cookie = newCookie(await renew(session, cookie))
  const before = await AuthSession.findById(session._id).lean()
  const limited = await renew(session)
  reject(limited, 429, 'RATE_LIMIT_EXCEEDED')
  expect(Number(limited.headers['retry-after'])).toBeGreaterThan(0)
  expect(before.consumedRefreshHashes).toHaveLength(10)
  expect(before.revokedAt).toBeNull()
  expect(await AuthSession.findById(session._id).lean()).toEqual(before)
})

it('devuelve 503 sin emitir credenciales con la conexión real cerrada', async () => {
  const session = await fixture()
  const before = await AuthSession.findById(session._id).lean()
  const database = mongoose.connection.name
  const base = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(/\/+$/, '')
  await disconnectDB()
  try {
    reject(await renew(session), 503, 'SERVICE_UNAVAILABLE')
  } finally {
    await connectDB(`${base}/${database}`)
  }
  expect(await AuthSession.findById(session._id).lean()).toEqual(before)
}, 15000)
