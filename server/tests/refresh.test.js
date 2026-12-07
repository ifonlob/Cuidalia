import { randomBytes } from 'node:crypto'
import { createServer } from 'node:net'
import express from 'express'
import jwt from 'jsonwebtoken'
import { mongo } from 'mongoose'
import request from 'supertest'
import { afterEach, expect, it, vi } from 'vitest'

import * as refreshController from '../src/controllers/refresh.js'
import { errorHandler } from '../src/middlewares/errorHandler.js'
import { createValidateOrigin } from '../src/middlewares/requireAllowedOrigin.js'
import { createRefreshRouter } from '../src/routes/refresh.js'
import { generateCsrfToken } from '../src/utils/csrfToken.js'
import { generateRefreshToken, hashRefreshToken } from '../src/utils/refreshToken.js'
import { verifyAccessToken } from '../src/utils/verifyAccessToken.js'

const origin = 'https://cuidalia.example'
const config = { secret: randomBytes(32) }
const refresh = generateRefreshToken()
const presentedHash = hashRefreshToken(refresh)
const csrfToken = generateCsrfToken()
const detail = 'detalle-privado-ficticio'
afterEach(() => vi.restoreAllMocks())

function fixture(match = 'current') {
  const session = {
    _id: '507f1f77bcf86cd799439011', userId: '507f1f77bcf86cd799439012',
    expiresAt: new Date(Date.now() + 60_000), revokedAt: null, match, csrfToken,
  }
  const operations = {
    findSessionByRefreshHash: vi.fn().mockResolvedValue(session),
    findUserById: vi.fn().mockResolvedValue({ isActive: true }),
    rotateRefreshToken: vi.fn().mockResolvedValue({
      status: 'rotated', sessionId: session._id, userId: session.userId, expiresAt: session.expiresAt,
    }),
    revokeSession: vi.fn().mockResolvedValue({ status: 'revoked', sessionId: session._id }),
  }
  const handleRefresh = refreshController.createRefreshController({ ...operations, config, secure: true })
  const app = express()
  app.use(createRefreshRouter({ ...operations, validateOrigin: createValidateOrigin(origin), handleRefresh }))
  app.use(errorHandler)
  const post = () => request(app).post('/refresh').set('Origin', origin).set('X-CSRF-Token', csrfToken)
    .set('Cookie', `refreshToken=${refresh}`)
  return { ...operations, post, session }
}

function rejected(response, status, code) {
  expect(response.status).toBe(status)
  expect(response.body).toEqual({ error: { code, message: expect.any(String) } })
  expect(response.headers['cache-control']).toBe('no-store')
  expect(response.headers['set-cookie']).toBeUndefined()
  expect(response.text).not.toContain(detail)
}

it('solo emite tras la rotación confirmada y conserva la expiración absoluta', async () => {
  const fixtureData = fixture()
  const response = await fixtureData.post().expect(200)
  expect(Object.keys(response.body)).toEqual(['accessToken'])
  const [cookie] = response.headers['set-cookie']
  const nextToken = cookie.match(/^refreshToken=([\w-]{43});/)?.[1]
  expect(nextToken).toBeDefined()
  expect(nextToken === refresh).toBe(false)
  const { session } = fixtureData
  expect(fixtureData.rotateRefreshToken).toHaveBeenCalledExactlyOnceWith({
    sessionId: session._id, expectedRefreshHash: presentedHash, newRefreshHash: hashRefreshToken(nextToken), now: expect.any(Date),
  })
  expect(cookie).toContain(`Expires=${session.expiresAt.toUTCString()}`)
  expect(cookie.split('; ')).toEqual(expect.arrayContaining(['Secure', 'HttpOnly', 'SameSite=Lax', 'Path=/api/auth']))
  expect(verifyAccessToken(response.body.accessToken, config)).toEqual({
    sub: session.userId, sid: session._id, exp: Math.floor(+session.expiresAt / 1000),
  })
})

it('una revocación por límite confirmada no se repite', async () => {
  const f = fixture()
  f.rotateRefreshToken.mockResolvedValue({ status: 'rotation_limited', sessionId: f.session._id })
  const response = await f.post()
  rejected(response, 401, 'SESSION_ROTATION_LIMIT_REACHED')
  expect(response.body.error.message).toBe('Tu sesión ha finalizado. Vuelve a iniciar sesión.')
  expect(f.revokeSession).not.toHaveBeenCalled()
})

it.each([
  ['missing', 'REFRESH_TOKEN_INVALID'], ['hash_mismatch', 'REFRESH_TOKEN_INVALID'],
  ['expired', 'SESSION_EXPIRED'], ['revoked', 'SESSION_REVOKED'],
])('una rotación no aplicada (%s) no emite ni revoca', async (reason, code) => {
  const f = fixture()
  f.rotateRefreshToken.mockResolvedValue({ status: 'not_applied', reason })
  rejected(await f.post(), 401, code)
  expect(f.revokeSession).not.toHaveBeenCalled()
})

it.each(['current', 'consumed'])('revoca una huella consumida detectada con coincidencia inicial %s', async (match) => {
  const f = fixture(match)
  f.rotateRefreshToken.mockResolvedValue({ status: 'not_applied', reason: 'reused' })
  rejected(await f.post(), 401, 'REFRESH_TOKEN_REUSED')
  expect(f.revokeSession).toHaveBeenCalledExactlyOnceWith(f.session._id, 'refresh_reuse', { presentedHash, now: expect.any(Date) })
  if (match === 'consumed') expect(f.rotateRefreshToken).not.toHaveBeenCalled()
})

it.each([
  ['missing', 'REFRESH_TOKEN_INVALID'], ['already_revoked', 'SESSION_REVOKED'], ['expired', 'SESSION_EXPIRED'],
])('no confirma reutilización si la revocación no se aplica (%s)', async (reason, code) => {
  const f = fixture('consumed')
  f.revokeSession.mockResolvedValue({ status: 'not_revoked', reason })
  rejected(await f.post(), 401, code)
})

it('relee si la condición de revocación no se cumple y no repite la escritura', async () => {
  const f = fixture('consumed')
  f.revokeSession.mockResolvedValue({ status: 'not_revoked', reason: 'condition_not_met' })
  f.findSessionByRefreshHash.mockResolvedValueOnce(f.session).mockResolvedValueOnce(null)
  rejected(await f.post(), 401, 'REFRESH_TOKEN_INVALID')
  expect(f.findSessionByRefreshHash).toHaveBeenCalledTimes(2)
  expect(f.revokeSession).toHaveBeenCalledTimes(1)
})

it.each([
  ['rotateRefreshToken', { status: 'not_applied', reason: 'desconocido' }],
  ['rotateRefreshToken', { status: 'rotation_limited', sessionId: '507f1f77bcf86cd799439099' }],
  ['revokeSession', { status: 'revoked', sessionId: '507f1f77bcf86cd799439099' }],
  ['revokeSession', { status: 'not_revoked', reason: 'condition_not_met' }],
])('falla sin emitir si %s confirma un resultado inconsistente', async (operation, result) => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const f = fixture(operation === 'revokeSession' ? 'consumed' : 'current')
  f[operation].mockResolvedValue(result)
  rejected(await f.post(), 500, 'INTERNAL_ERROR')
  expect(f[operation]).toHaveBeenCalledTimes(1)
})

it.each(['sessionId', 'userId', 'expiresAt'])('no firma si la confirmación cambia %s', async (field) => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const sign = vi.spyOn(jwt, 'sign')
  const f = fixture()
  f.rotateRefreshToken.mockResolvedValue({
    status: 'rotated', sessionId: f.session._id, userId: f.session.userId, expiresAt: f.session.expiresAt,
    [field]: field === 'expiresAt' ? new Date(+f.session.expiresAt + 1) : '507f1f77bcf86cd799439013',
  })
  rejected(await f.post(), 500, 'INTERNAL_ERROR')
  expect(sign).not.toHaveBeenCalled()
})

it('si falla la firma, no entrega credenciales ni intenta compensar', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const f = fixture()
  vi.spyOn(jwt, 'sign').mockImplementationOnce(() => { throw new Error(detail) })
  rejected(await f.post(), 500, 'INTERNAL_ERROR')
  expect(f.rotateRefreshToken).toHaveBeenCalledTimes(1)
  expect(f.revokeSession).not.toHaveBeenCalled()
  expect(log).toHaveBeenCalledExactlyOnceWith('Error interno al procesar una petición.')
})

it.each(['findSessionByRefreshHash', 'rotateRefreshToken', 'revokeSession'])('sanea una indisponibilidad en %s', async (operation) => {
  const f = fixture(operation === 'revokeSession' ? 'consumed' : 'current')
  f[operation].mockRejectedValue(new mongo.MongoNotConnectedError(detail))
  rejected(await f.post(), 503, 'SERVICE_UNAVAILABLE')
})

it('devuelve 503 si el driver real no puede seleccionar un servidor por un fallo de red', async () => {
  // Reserva un puerto local sin MongoDB y cierra las conexiones sin responder al driver.
  const listener = createServer((socket) => socket.destroy())
  await new Promise((resolve, reject) => {
    listener.once('error', reject)
    listener.listen(0, '127.0.0.1', resolve)
  })
  const { port } = listener.address()
  const client = new mongo.MongoClient(`mongodb://127.0.0.1:${port}`, { serverSelectionTimeoutMS: 300 })
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const f = fixture()
  let observed
  f.findSessionByRefreshHash.mockImplementationOnce(async () => {
    try {
      await client.db('cuidalia_test_refresh').collection('sessions').findOne({})
    } catch (error) {
      observed = error
      throw error
    }
  })

  try {
    const response = await f.post()
    expect(observed).toBeInstanceOf(mongo.MongoServerSelectionError)
    expect(observed.cause).toBeInstanceOf(mongo.MongoNetworkError)
    rejected(response, 503, 'SERVICE_UNAVAILABLE')
    expect(response.text.includes(observed.message)).toBe(false)
    expect(response.text.includes(`127.0.0.1:${port}`)).toBe(false)
    expect(f.findUserById).not.toHaveBeenCalled()
    expect(f.rotateRefreshToken).not.toHaveBeenCalled()
    expect(f.revokeSession).not.toHaveBeenCalled()
    expect(log).not.toHaveBeenCalled()
  } finally {
    await client.close()
    await new Promise((resolve) => listener.close(resolve))
  }
})

it('no trata como temporal un fallo de selección con otra causa', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const f = fixture()
  const cause = new mongo.MongoServerError({ message: detail, code: 18 })
  f.findSessionByRefreshHash.mockRejectedValue(new mongo.MongoServerSelectionError(detail, { error: cause }))
  rejected(await f.post(), 500, 'INTERNAL_ERROR')
  expect(f.rotateRefreshToken).not.toHaveBeenCalled()
  expect(f.revokeSession).not.toHaveBeenCalled()
  expect(log).toHaveBeenCalledExactlyOnceWith('Error interno al procesar una petición.')
})
