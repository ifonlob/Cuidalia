import { createHash } from 'node:crypto'
import { Types } from 'mongoose'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { identifyLogoutSession } from '../src/services/logout.js'

const now = 1_800_000_000_000
const sessionId = new Types.ObjectId()
const refreshToken = Buffer.alloc(32, 7).toString('base64url')
const hash = createHash('sha256').update(refreshToken).digest('hex')
const session = { _id: sessionId, expiresAt: new Date(now + 1000), revokedAt: null, csrfToken: 'csrf-ficticio' }

beforeEach(() => vi.spyOn(Date, 'now').mockReturnValue(now))
afterEach(() => vi.restoreAllMocks())

it.each([undefined, '', 'malformado', `${refreshToken} `])('no consulta con cookie ausente o inválida', async (refreshToken) => {
  const find = vi.fn()
  expect(await identifyLogoutSession({ sessionId: String(sessionId), refreshToken }, find)).toEqual({ kind: 'inactive' })
  expect(find).not.toHaveBeenCalled()
})

it.each(['vigente', 'consumida'])('identifica solo por huella y admite coincidencia %s', async (match) => {
  const find = vi.fn().mockResolvedValue({ session, match })
  expect(await identifyLogoutSession({ sessionId: String(sessionId), refreshToken }, find)).toEqual({ kind: 'active', session })
  expect(find).toHaveBeenCalledExactlyOnceWith(hash, { includeCsrf: true })
})

it.each([
  null,
  { session: { ...session, expiresAt: new Date(now) }, match: 'vigente' },
  { session: { ...session, revokedAt: new Date(now - 1) }, match: 'consumida' },
])('clasifica huella desconocida o sesión no activa sin suponer revocación', async (record) => {
  expect(await identifyLogoutSession({ sessionId: String(sessionId), refreshToken }, async () => record)).toEqual({ kind: 'inactive' })
})

it('devuelve mismatch solo cuando la sesión identificada está activa', async () => {
  const result = await identifyLogoutSession({ sessionId: String(new Types.ObjectId()), refreshToken }, async () => ({ session, match: 'vigente' }))
  expect(result).toEqual({ kind: 'mismatch' })
})

it('no trata una fecha inválida como ausencia de sesión', async () => {
  await expect(identifyLogoutSession({ sessionId: String(sessionId), refreshToken }, async () => ({
    session: { ...session, expiresAt: new Date(NaN) }, match: 'vigente',
  }))).rejects.toThrow()
})

it('propaga el fallo de lectura en vez de devolver un resultado idempotente', async () => {
  const find = vi.fn().mockRejectedValue(new Error('fallo-ficticio'))
  await expect(identifyLogoutSession({ sessionId: String(sessionId), refreshToken }, find)).rejects.toThrow('fallo-ficticio')
})
