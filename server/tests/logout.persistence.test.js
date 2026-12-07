import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'

import { createApp } from '../src/app.js'
import { connectDB, disconnectDB } from '../src/config/db.js'
import AuthSession from '../src/models/AuthSession.js'
import { createSession, findSessionByRefreshHash, revokeSession } from '../src/services/sessions.js'
import { generateCsrfToken } from '../src/utils/csrfToken.js'
import { generateRefreshToken, hashRefreshToken } from '../src/utils/refreshToken.js'
import { sessionData } from './helpers/persistence-fixtures.js'
import { clearCollections, connectTestDatabase, disconnectTestDatabase } from './helpers/test-database.js'

const origin = 'https://cuidalia.example'
const app = createApp({ securityConfig: { publicOrigin: origin, trustProxy: false }, jwtConfig: { secret: randomBytes(32) } })

beforeAll(() => connectTestDatabase('be5_logout'))
afterAll(disconnectTestDatabase)
beforeEach(() => clearCollections(AuthSession))
afterEach(() => vi.restoreAllMocks())

async function fixture() {
  const refresh = generateRefreshToken()
  const hash = hashRefreshToken(refresh)
  const csrf = generateCsrfToken()
  const session = await createSession(sessionData({ currentRefreshHash: hash, csrfToken: csrf }))
  return { refresh, hash, csrf, id: session._id }
}

function logout(session, { csrf = session.csrf, requestOrigin = origin, id = session.id } = {}) {
  const post = request(app).post('/api/auth/logout').set('Origin', requestOrigin)
    .set('Cookie', `refreshToken=${session.refresh}`)
  if (csrf) post.set('X-CSRF-Token', csrf)
  return post.send({ sessionId: String(id) })
}

function expectCleared(response) {
  expect(response.status).toBe(204)
  expect(response.text).toBe('')
  expect(response.headers['cache-control']).toBe('no-store')
  expect(response.headers['set-cookie']).toEqual([
    expect.stringMatching(/^refreshToken=; Path=\/api\/auth; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax$/),
  ])
}

it.each(['current', 'consumed'])('revoca una huella %s, borra la cookie y no sobrescribe la revocación al repetir', async (match) => {
  const session = await fixture()
  if (match === 'consumed') {
    await AuthSession.updateOne({ _id: session.id }, {
      currentRefreshHash: hashRefreshToken(generateRefreshToken()), consumedRefreshHashes: [session.hash],
    })
  }
  expectCleared(await logout(session))
  const first = await AuthSession.findById(session.id).lean()
  expect(first.revokedAt).toBeInstanceOf(Date)
  expect(first.revocationReason).toBe('logout')
  expectCleared(await logout(session, { csrf: null }))
  const second = await AuthSession.findById(session.id).lean()
  expect(second).toEqual(first)
})

it.each(['inexistente', 'caducada', 'revocada'])('no necesita CSRF para una sesión %s', async (state) => {
  const session = await fixture()
  if (state === 'inexistente') await AuthSession.deleteOne({ _id: session.id })
  if (state === 'caducada') {
    const expiresAt = new Date(Date.now() + 60_000)
    await AuthSession.updateOne({ _id: session.id }, { expiresAt })
    vi.spyOn(Date, 'now').mockReturnValue(+expiresAt)
  }
  if (state === 'revocada') await revokeSession(session.id, 'logout')
  const before = await AuthSession.findById(session.id).lean()
  expectCleared(await logout(session, { csrf: null }))
  expect(await AuthSession.findById(session.id).lean()).toEqual(before)
})

it.each([
  ['mismatch', 409, 'SESSION_MISMATCH', { csrf: null, id: '507f1f77bcf86cd799439099' }],
  ['CSRF ausente', 403, 'CSRF_INVALID', { csrf: null }],
  ['CSRF incorrecto', 403, 'CSRF_INVALID', { csrf: 'incorrecto' }],
  ['origen ajeno', 403, 'ORIGIN_NOT_ALLOWED', { requestOrigin: 'https://otro.example' }],
  ['ID inválido', 400, 'VALIDATION_ERROR', { id: 'invalido' }],
])('rechaza %s sin cambiar la sesión o la cookie', async (_case, status, code, options) => {
  const session = await fixture()
  const before = await AuthSession.findById(session.id).lean()
  const lookup = vi.spyOn(AuthSession, 'findOne')
  const response = await logout(session, options).expect(status)
  expect(response.body).toEqual({ error: { code, message: expect.any(String) } })
  expect(response.text).not.toContain(String(session.id))
  expect(response.headers['set-cookie']).toBeUndefined()
  expect(response.headers['cache-control']).toBe('no-store')
  if (status === 400 || code === 'ORIGIN_NOT_ALLOWED') expect(lookup).not.toHaveBeenCalled()
  expect(await AuthSession.findById(session.id).lean()).toEqual(before)
})

it('devuelve 503 y conserva la cookie ante una desconexión real', async () => {
  const session = await fixture()
  const database = mongoose.connection.name
  const base = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(/\/+$/, '')
  await disconnectDB()
  try {
    await expect(findSessionByRefreshHash(session.hash)).rejects.toBeInstanceOf(mongoose.mongo.MongoNotConnectedError)
    await expect(revokeSession(session.id, 'logout')).rejects.toBeInstanceOf(mongoose.mongo.MongoNotConnectedError)
    const response = await logout(session).expect(503)
    expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE')
    expect(response.headers['cache-control']).toBe('no-store')
    expect(response.headers['set-cookie']).toBeUndefined()
  } finally {
    await connectDB(`${base}/${database}`)
  }
  expect((await AuthSession.findById(session.id).lean()).revokedAt).toBeNull()
}, 20000)
