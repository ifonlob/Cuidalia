import { randomBytes } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { loadJwtConfig } from '../src/config/jwt.js'
import { verifyAccessToken } from '../src/utils/verifyAccessToken.js'

const secret = randomBytes(32)
const config = loadJwtConfig({ JWT_SECRET: secret.toString('base64') })
const now = 1_800_000_000
const claims = {
  sub: '507f1f77bcf86cd799439011',
  sid: '507f1f77bcf86cd799439012',
  iss: 'cuidalia-api',
  aud: 'cuidalia-api',
  iat: now - 899,
  exp: now + 1,
}

beforeEach(() => vi.spyOn(Date, 'now').mockReturnValue(now * 1000))
afterEach(() => vi.restoreAllMocks())

function sign(overrides = {}, { key = secret, algorithm = 'HS256' } = {}) {
  return jwt.sign(JSON.stringify({ ...claims, ...overrides }), key, { algorithm })
}

it.each([now + 1, now])('verifica la firma y los claims sin decidir la caducidad efectiva (exp=%s)', (exp) => {
  expect(verifyAccessToken(sign({ exp }), config)).toEqual({ sub: claims.sub, sid: claims.sid, exp })
})

it('rechaza una firma hecha con otra clave', () => {
  expect(verifyAccessToken(sign({}, { key: randomBytes(32) }), config)).toBeNull()
})

it('rechaza un algoritmo distinto de HS256', () => {
  expect(verifyAccessToken(sign({}, { algorithm: 'HS384' }), config)).toBeNull()
})

it('solo verifica con HS256 aunque el llamador indique otro algoritmo', () => {
  const callerConfig = { ...config, algorithm: 'HS384' }

  expect(verifyAccessToken(sign(), callerConfig)).toEqual({ sub: claims.sub, sid: claims.sid, exp: claims.exp })
  expect(verifyAccessToken(sign({}, { algorithm: 'HS384' }), callerConfig)).toBeNull()
})

it.each([
  ['otro emisor', { iss: 'otro-emisor' }, { issuer: 'otro-emisor' }],
  ['otra audiencia', { aud: 'otra-audiencia' }, { audience: 'otra-audiencia' }],
  ['900 segundos excedidos', { exp: now + 2 }, { maxAccessLifetimeSeconds: 1800 }],
])('rechaza %s aunque la configuración del llamador lo permita', (_case, overrides, options) => {
  expect(verifyAccessToken(sign(overrides), { ...config, ...options })).toBeNull()
})

it('rechaza una audiencia adicional aunque incluya cuidalia-api', () => {
  expect(verifyAccessToken(sign({ aud: ['cuidalia-api', 'otra-audiencia'] }), config)).toBeNull()
})

it.each(Object.keys(claims))('rechaza un token sin %s', (claim) => {
  expect(verifyAccessToken(sign({ [claim]: undefined }), config)).toBeNull()
})

it.each([
  ['sub no hexadecimal', { sub: 'z'.repeat(24) }],
  ['sid corto', { sid: claims.sid.slice(1) }],
  ['sub no textual', { sub: { id: claims.sub } }],
  ['sid no textual', { sid: [claims.sid] }],
  ['emisor incorrecto', { iss: 'otra-api' }],
  ['audiencia incorrecta', { aud: 'otra-api' }],
  ['iat fraccionario', { iat: now - 1.5 }],
  ['exp fraccionario', { exp: now + 0.5 }],
  ['iat inseguro', { iat: Number.MAX_SAFE_INTEGER + 1, exp: Number.MAX_SAFE_INTEGER + 3 }],
  ['exp inseguro', { iat: Number.MAX_SAFE_INTEGER, exp: Number.MAX_SAFE_INTEGER + 1 }],
  ['iat textual', { iat: String(now) }],
  ['exp textual', { exp: String(now + 1) }],
  ['exp igual a iat', { exp: claims.iat }],
  ['exp anterior a iat', { exp: claims.iat - 1 }],
  ['duración de 901 segundos', { exp: now + 2 }],
])('rechaza %s', (_case, overrides) => {
  expect(verifyAccessToken(sign(overrides), config)).toBeNull()
})
