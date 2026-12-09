import { createHash, randomBytes } from 'node:crypto'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { Types } from 'mongoose'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { createLogin } from '../src/services/login.js'
import { verifyAccessToken } from '../src/utils/verifyAccessToken.js'

const now = 1_800_000_000_123
const expiresAt = new Date(now + 7 * 24 * 60 * 60 * 1000)
const userId = new Types.ObjectId()
const sessionId = new Types.ObjectId()
const config = { secret: randomBytes(32) }
const credentials = { email: 'cuidador@cuidalia.example', password: 'Clavé de prueba' }
const companyId = new Types.ObjectId()
const user = { _id: userId, companyId, name: 'Usuario de prueba', role: 'cuidador', email: credentials.email, isActive: true, passwordHash: 'solo-doble' }

beforeEach(() => vi.spyOn(Date, 'now').mockReturnValue(now))
afterEach(() => vi.restoreAllMocks())

function setup() {
  const createSession = vi.fn(async (data) => ({ ...data, _id: sessionId }))
  const findUserForLogin = vi.fn().mockResolvedValue(user)
  const compare = vi.spyOn(bcrypt, 'compare').mockResolvedValue(true)
  return { createSession, findUserForLogin, compare }
}

it('firma solo tras confirmar la sesión y guarda la huella del refresh entregado', async () => {
  const deps = setup()
  const sign = vi.spyOn(jwt, 'sign')
  deps.createSession.mockImplementationOnce(async (data) => {
    expect(sign).not.toHaveBeenCalled()
    return { ...data, _id: sessionId }
  })

  const result = await createLogin({ ...deps, config })(credentials)
  expect(result.sessionId).toBe(String(sessionId))
  expect(result.user).toEqual({ id: String(userId), companyId: String(companyId), name: user.name, role: user.role, email: user.email })
  expect(result.expiresAt).toEqual(expiresAt)
  expect(Buffer.from(result.refreshToken, 'base64url')).toHaveLength(32)
  expect(result.csrfToken).toMatch(/^[\w-]{43}$/)
  expect(result.csrfToken).not.toBe(result.refreshToken)
  expect(deps.createSession).toHaveBeenCalledExactlyOnceWith({
    userId, expiresAt, csrfToken: result.csrfToken,
    currentRefreshHash: createHash('sha256').update(result.refreshToken, 'utf8').digest('hex'),
  })
  expect(verifyAccessToken(result.accessToken, config)).toEqual({
    sub: String(userId), sid: String(sessionId), exp: Math.floor(now / 1000) + 900,
  })
})

it('no crea sesión si la comparación es negativa', async () => {
  const deps = setup()
  deps.compare.mockResolvedValue(false)
  expect(await createLogin({ ...deps, config })(credentials)).toBeNull()
  expect(deps.createSession).not.toHaveBeenCalled()
})

it.each([
  ['sin confirmación', null],
  ['sin ID válido', { _id: 'incorrecto', userId, expiresAt }],
  ['de otro usuario', { _id: sessionId, userId: new Types.ObjectId(), expiresAt }],
  ['con otro vencimiento', { _id: sessionId, userId, expiresAt: new Date(+expiresAt + 1) }],
])('no firma una sesión %s', async (_label, session) => {
  const deps = setup()
  const sign = vi.spyOn(jwt, 'sign')
  deps.createSession.mockResolvedValueOnce(session)
  await expect(createLogin({ ...deps, config })(credentials)).rejects.toThrow()
  expect(sign).not.toHaveBeenCalled()
})

it('no firma si falla la escritura', async () => {
  const deps = setup()
  const sign = vi.spyOn(jwt, 'sign')
  deps.createSession.mockRejectedValueOnce(new Error('Escritura no confirmada'))
  await expect(createLogin({ ...deps, config })(credentials)).rejects.toThrow()
  expect(sign).not.toHaveBeenCalled()
})

it('no devuelve credenciales si falla la firma tras confirmar la sesión', async () => {
  const deps = setup()
  deps.createSession.mockImplementationOnce(async (data) => {
    vi.mocked(Date.now).mockReturnValue(+expiresAt)
    return { ...data, _id: sessionId }
  })
  await expect(createLogin({ ...deps, config })(credentials)).rejects.toThrow(RangeError)
  expect(deps.createSession).toHaveBeenCalledTimes(1)
})
