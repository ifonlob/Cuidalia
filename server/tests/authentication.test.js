import { randomBytes } from 'node:crypto'
import express from 'express'
import jwt from 'jsonwebtoken'
import { mongo, Types } from 'mongoose'
import request from 'supertest'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { loadJwtConfig } from '../src/config/jwt.js'
import { createAuthenticate } from '../src/middlewares/authenticate.js'
import { errorHandler } from '../src/middlewares/errorHandler.js'

const userId = '507f1f77bcf86cd799439011'
const sessionId = '507f1f77bcf86cd799439012'
const secret = randomBytes(32)
const config = loadJwtConfig({ JWT_SECRET: secret.toString('base64') })
const nowSeconds = 1_800_000_000
const now = nowSeconds * 1000
const companyId = '507f1f77bcf86cd799439013'

beforeEach(() => vi.spyOn(Date, 'now').mockReturnValue(now))
afterEach(() => vi.restoreAllMocks())

function signClaims(overrides = {}, algorithm = 'HS256') {
  return jwt.sign(JSON.stringify({
    sub: userId,
    sid: sessionId,
    iss: 'cuidalia-api',
    aud: 'cuidalia-api',
    iat: nowSeconds - 899,
    exp: nowSeconds + 1,
    ...overrides,
  }), secret, { algorithm })
}

function signAccessToken(signingKey) {
  return jwt.sign({ sub: userId, sid: sessionId }, signingKey, {
    algorithm: 'HS256',
    issuer: 'cuidalia-api',
    audience: 'cuidalia-api',
    expiresIn: 900,
  })
}

function createTestApp() {
  const app = express()
  const session = {
    userId: new Types.ObjectId(userId),
    expiresAt: new Date(now + 1000),
    revokedAt: null,
  }
  const user = {
    _id: new Types.ObjectId(userId),
    name: 'Usuario de prueba',
    email: 'usuario@cuidalia.example',
    companyId: new Types.ObjectId(companyId),
    role: 'cuidador',
    isActive: true,
  }
  const findSessionById = vi.fn().mockResolvedValue(session)
  const findUserById = vi.fn().mockResolvedValue(user)
  const controller = vi.fn((req, res) => res.json({ user: req.user, auth: req.auth }))
  const observeIdentity = vi.fn()

  app.use((req, res, next) => {
    res.on('finish', () => observeIdentity(req.user, req.auth))
    next()
  })

  app.get('/api/auth/me', createAuthenticate({ config, findSessionById, findUserById }), controller)
  app.use(errorHandler)

  return {
    session, user, findSessionById, findUserById, controller, observeIdentity,
    getMe: (token) => request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`),
  }
}

it('rechaza una firma inválida antes de iniciar la comprobación de sesión', async () => {
  await assertInvalidAccess(signAccessToken(randomBytes(32)))
})

it.each(['sub', 'sid', 'iat', 'exp', 'iss', 'aud'])(
  'rechaza un JWT sin %s antes de consultar persistencia',
  async (claim) => assertInvalidAccess(signClaims({ [claim]: undefined })),
)

it.each([
  ['sub no hexadecimal', { sub: 'z'.repeat(24) }],
  ['sid de longitud incorrecta', { sid: sessionId.slice(1) }],
  ['sub no textual', { sub: { id: userId } }],
  ['sid no textual', { sid: [sessionId] }],
  ['iat fraccionario', { iat: nowSeconds - 1.5 }],
  ['exp fraccionario', { exp: nowSeconds + 0.5 }],
  ['iat inseguro', { iat: Number.MAX_SAFE_INTEGER + 1, exp: Number.MAX_SAFE_INTEGER + 3 }],
  ['exp inseguro', { iat: Number.MAX_SAFE_INTEGER, exp: Number.MAX_SAFE_INTEGER + 1 }],
  ['iat textual', { iat: String(nowSeconds) }],
  ['exp textual', { exp: String(nowSeconds + 1) }],
  ['exp igual a iat', { exp: nowSeconds - 899 }],
  ['exp anterior a iat', { exp: nowSeconds - 900 }],
  ['duración de 901 segundos', { exp: nowSeconds + 2 }],
  ['emisor distinto', { iss: 'otra-api' }],
  ['audiencia distinta', { aud: 'otra-api' }],
])('rechaza %s antes de consultar persistencia', async (_case, claims) => {
  await assertInvalidAccess(signClaims(claims))
})

it('rechaza HS384 antes de consultar persistencia', async () => {
  await assertInvalidAccess(signClaims({}, 'HS384'))
})

async function assertInvalidAccess(token) {
  const { getMe, findSessionById, findUserById, controller } = createTestApp()
  const response = await getMe(token)

  expectRejection(response, 401, 'ACCESS_TOKEN_INVALID', controller)
  expect(findSessionById).not.toHaveBeenCalled()
  expect(findUserById).not.toHaveBeenCalled()
}

function expectRejection(response, status, code, controller) {
  expect(response.status).toBe(status)
  expect(response.body).toEqual({ error: { code, message: expect.any(String) } })
  expect(controller).not.toHaveBeenCalled()
}

it('prioriza SESSION_EXPIRED cuando sesión y access alcanzan su expiración', async () => {
  const { getMe, session, findSessionById, findUserById, controller } = createTestApp()
  session.expiresAt = new Date(now)
  session.revokedAt = new Date(now - 1000)

  expectRejection(await getMe(signClaims({ exp: nowSeconds })), 401, 'SESSION_EXPIRED', controller)
  expect(findSessionById).toHaveBeenCalledExactlyOnceWith(new Types.ObjectId(sessionId))
  expect(findUserById).not.toHaveBeenCalled()
})

it.each([
  ['ausente', null, 'SESSION_INVALID'],
  ['de otro titular', { userId: new Types.ObjectId(companyId), expiresAt: new Date(now) }, 'SESSION_INVALID'],
  ['revocada pero vigente', { revokedAt: new Date(now - 1) }, 'SESSION_REVOKED'],
])('rechaza la sesión %s sin buscar al usuario', async (_case, state, code) => {
  const { getMe, session, findSessionById, findUserById, controller } = createTestApp()
  findSessionById.mockResolvedValue(state && { ...session, ...state })

  expectRejection(await getMe(signClaims({ exp: nowSeconds })), 401, code, controller)
  expect(findUserById).not.toHaveBeenCalled()
})

it('rechaza una caducidad de sesión inválida antes de buscar al usuario', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const { getMe, session, findUserById, controller, observeIdentity } = createTestApp()
  session.expiresAt = new Date(NaN)

  expectRejection(await getMe(signClaims()), 500, 'INTERNAL_ERROR', controller)
  expect(findUserById).not.toHaveBeenCalled()
  expect(observeIdentity).toHaveBeenCalledExactlyOnceWith(undefined, undefined)
})

it.each([
  ['ausente', null],
  ['inactivo', { isActive: false }],
])('prioriza SESSION_INVALID cuando el usuario está %s, aunque el access haya caducado', async (_case, state) => {
  const { getMe, user, findUserById, controller } = createTestApp()
  findUserById.mockResolvedValue(state && { ...user, ...state })

  expectRejection(await getMe(signClaims({ exp: nowSeconds })), 401, 'SESSION_INVALID', controller)
  expect(findUserById).toHaveBeenCalledExactlyOnceWith(new Types.ObjectId(userId))
})

it('devuelve ACCESS_TOKEN_EXPIRED exactamente en exp si la sesión y el usuario son válidos', async () => {
  const { getMe, session, findUserById, controller, observeIdentity } = createTestApp()
  session.expiresAt = new Date(now + 1)

  expectRejection(await getMe(signClaims({ exp: nowSeconds })), 401, 'ACCESS_TOKEN_EXPIRED', controller)
  expect(findUserById).toHaveBeenCalledExactlyOnceWith(new Types.ObjectId(userId))
  expect(observeIdentity).toHaveBeenCalledExactlyOnceWith(undefined, undefined)
})

it.each([true, false])('prioriza SESSION_EXPIRED si ambos plazos vencen durante la lectura (usuario activo: %s)', async (isActive) => {
  const { getMe, user, findSessionById, findUserById, controller, observeIdentity } = createTestApp()
  findUserById.mockImplementationOnce(async () => {
    await Promise.resolve()
    vi.mocked(Date.now).mockReturnValue(now + 1000)
    return { ...user, isActive }
  })

  expectRejection(await getMe(signClaims()), 401, 'SESSION_EXPIRED', controller)
  expect(findSessionById).toHaveBeenCalledExactlyOnceWith(new Types.ObjectId(sessionId))
  expect(findUserById).toHaveBeenCalledExactlyOnceWith(new Types.ObjectId(userId))
  expect(observeIdentity).toHaveBeenCalledExactlyOnceWith(undefined, undefined)
})

it.each(['findSessionById', 'findUserById'])('traduce un fallo de %s a 503 sin autenticar', async (read) => {
  const harness = createTestApp()
  harness[read].mockRejectedValue(new mongo.MongoNetworkError('Detalle interno de MongoDB'))

  const response = await harness.getMe(signClaims({ exp: nowSeconds }))
  expectRejection(response, 503, 'SERVICE_UNAVAILABLE', harness.controller)
  expect(response.text).not.toContain('Detalle interno de MongoDB')
  if (read === 'findSessionById') expect(harness.findUserById).not.toHaveBeenCalled()
})

it.each(['findSessionById', 'findUserById'])('deriva un error de programación de %s al manejador central', async (read) => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const harness = createTestApp()
  harness[read].mockRejectedValue(new TypeError('Detalle interno de programación'))

  const response = await harness.getMe(signClaims())
  expectRejection(response, 500, 'INTERNAL_ERROR', harness.controller)
  expect(response.text).not.toContain('Detalle interno de programación')
  expect(harness.observeIdentity).toHaveBeenCalledExactlyOnceWith(undefined, undefined)
})

it.each([
  ['findSessionById', 404, 'RESOURCE_NOT_FOUND'],
  ['findUserById', 401, 'ACCESS_TOKEN_EXPIRED'],
])('no usa los metadatos HTTP de errores inesperados de %s', async (read, status, code) => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const harness = createTestApp()
  harness[read].mockRejectedValue(Object.assign(new Error('Detalle privado de persistencia'), { status, code }))

  const response = await harness.getMe(signClaims())
  expectRejection(response, 500, 'INTERNAL_ERROR', harness.controller)
  expect(response.text).not.toContain('Detalle privado de persistencia')
  expect(harness.observeIdentity).toHaveBeenCalledExactlyOnceWith(undefined, undefined)
  expect(log).toHaveBeenCalledExactlyOnceWith('Error interno al procesar una petición.')
})

it('establece solo la identidad autenticada un milisegundo antes de que caduquen sesión y access', async () => {
  const { getMe, controller } = createTestApp()
  vi.mocked(Date.now).mockReturnValue(now + 999)

  const response = await getMe(signClaims())

  expect(response.status).toBe(200)
  expect(response.body).toEqual({
    user: { id: userId, name: 'Usuario de prueba', email: 'usuario@cuidalia.example', role: 'cuidador', companyId },
    auth: { sessionId },
  })
  expect(controller).toHaveBeenCalledTimes(1)
})
