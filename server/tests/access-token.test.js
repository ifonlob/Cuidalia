import { randomBytes } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { loadJwtConfig } from '../src/config/jwt.js'
import { issueAccessToken } from '../src/utils/issueAccessToken.js'
import { verifyAccessToken } from '../src/utils/verifyAccessToken.js'

const config = loadJwtConfig({ JWT_SECRET: randomBytes(32).toString('base64') })
const userId = '507f1f77bcf86cd799439011'
const sessionId = '507f1f77bcf86cd799439012'
const iat = 1_800_000_000
const now = iat * 1000 + 500

beforeEach(() => vi.spyOn(Date, 'now').mockReturnValue(now))
afterEach(() => vi.restoreAllMocks())

it.each([
  ['sesión más larga que el access', now + 1_000_000, iat + 900],
  ['sesión más corta, sin redondear al alza', now + 60_399, iat + 60],
  ['siguiente segundo Unix', now + 500, iat + 1],
])('emite un token verificable con HS256 y exp correcto para %s', (_case, deadline, exp) => {
  const token = issueAccessToken({ userId, sessionId, expiresAt: new Date(deadline) }, config)

  expect(typeof token).toBe('string')
  expect(verifyAccessToken(token, config)).toEqual({ sub: userId, sid: sessionId, exp })
  const { header, payload } = jwt.decode(token, { complete: true })
  expect(header.alg).toBe('HS256')
  expect(payload).toEqual({ sub: userId, sid: sessionId, iss: 'cuidalia-api', aud: 'cuidalia-api', iat, exp })
})

it.each([
  ['ya caducada', now - 1],
  ['justo en su exp', now],
  ['vigente con exp e iat en el mismo segundo', now + 499],
])('no emite para una sesión %s', (_case, deadline) => {
  expect(() => issueAccessToken({ userId, sessionId, expiresAt: new Date(deadline) }, config)).toThrow(RangeError)
})

it.each([
  ['el máximo de 900 segundos', now + 1_000_000, iat + 900],
  ['el vencimiento absoluto de la sesión', now + 60_399, iat + 60],
])('mantiene la política fija y respeta %s con una configuración alternativa', (_case, deadline, exp) => {
  const token = issueAccessToken({ userId, sessionId, expiresAt: new Date(deadline) }, {
    ...config, algorithm: 'HS384', issuer: 'otro-emisor', audience: 'otra-audiencia', maxAccessLifetimeSeconds: 1800,
  })

  const { header, payload } = jwt.decode(token, { complete: true })
  expect(header.alg).toBe('HS256')
  expect(payload).toEqual({ sub: userId, sid: sessionId, iss: 'cuidalia-api', aud: 'cuidalia-api', iat, exp })
  expect(verifyAccessToken(token, config)).toEqual({ sub: userId, sid: sessionId, exp })
})

it.each([
  ['identificador de usuario inválido', { userId: 'z'.repeat(24) }],
  ['identificador de sesión no textual', { sessionId: [sessionId] }],
  ['fecha de sesión inválida', { expiresAt: new Date(NaN) }],
])('no firma si recibe %s', (_case, overrides) => {
  const input = { userId, sessionId, expiresAt: new Date(now + 60_000), ...overrides }
  expect(() => issueAccessToken(input, config)).toThrow(TypeError)
})
