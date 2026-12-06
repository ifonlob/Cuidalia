import { Types } from 'mongoose'
import { describe, expect, it, vi } from 'vitest'

import { createCsrfRecovery } from '../src/services/csrfRecovery.js'
import { generateCsrfToken } from '../src/utils/csrfToken.js'
import { generateRefreshToken, hashRefreshToken } from '../src/utils/refreshToken.js'

const now = new Date('2026-12-06T12:00:00.000Z')
const userId = new Types.ObjectId()
const sessionId = new Types.ObjectId()
const csrfToken = generateCsrfToken()
const refreshToken = generateRefreshToken()

function session(overrides = {}) {
  return {
    _id: sessionId,
    userId,
    expiresAt: new Date(now.getTime() + 60_000),
    revokedAt: null,
    match: 'current',
    csrfToken,
    ...overrides,
  }
}

function setup({ lookup = session(), user = { _id: userId, isActive: true } } = {}) {
  const findSessionByRefreshHash = vi.fn().mockResolvedValue(lookup)
  const findUserById = vi.fn().mockResolvedValue(user)
  const recovery = createCsrfRecovery({
    findSessionByRefreshHash,
    findUserById,
    now: () => now,
  })
  return { recovery, findSessionByRefreshHash, findUserById }
}

describe('createCsrfRecovery', () => {
  it('recupera CSRF de una huella vigente', async () => {
    const { recovery, findSessionByRefreshHash, findUserById } = setup()

    await expect(recovery(refreshToken)).resolves.toEqual({
      status: 'ok',
      csrfToken,
      sessionId: String(sessionId),
    })
    expect(findSessionByRefreshHash).toHaveBeenCalledExactlyOnceWith(hashRefreshToken(refreshToken), {
      includeCsrf: true,
    })
    expect(findUserById).toHaveBeenCalledExactlyOnceWith(userId)
  })

  it.each(['current', 'consumed', 'vigente', 'consumida'])('acepta el estado %s', async (match) => {
    const { recovery } = setup({ lookup: session({ match }) })

    await expect(recovery(refreshToken)).resolves.toMatchObject({ status: 'ok' })
  })

  it('acepta la forma envuelta { session, match }', async () => {
    const { recovery } = setup({ lookup: { session: session(), match: 'current' } })

    await expect(recovery(refreshToken)).resolves.toMatchObject({ status: 'ok' })
  })

  it.each([
    ['cookie inválida', undefined],
    ['token corto', 'x'],
    ['token no base64url', '!'.repeat(43)],
  ])('rechaza %s sin consultar persistencia', async (_name, token) => {
    const { recovery, findSessionByRefreshHash } = setup()

    await expect(recovery(token)).resolves.toEqual({ status: 'invalid' })
    expect(findSessionByRefreshHash).not.toHaveBeenCalled()
  })

  it('rechaza una huella desconocida', async () => {
    const { recovery, findUserById } = setup({ lookup: null })

    await expect(recovery(refreshToken)).resolves.toEqual({ status: 'invalid' })
    expect(findUserById).not.toHaveBeenCalled()
  })

  it('rechaza un estado de coincidencia desconocido', async () => {
    const { recovery } = setup({ lookup: session({ match: 'otro' }) })

    await expect(recovery(refreshToken)).resolves.toEqual({ status: 'invalid' })
  })

  it('rechaza una sesión revocada', async () => {
    const { recovery } = setup({ lookup: session({ revokedAt: new Date(now.getTime() - 1) }) })

    await expect(recovery(refreshToken)).resolves.toEqual({ status: 'invalid' })
  })

  it('rechaza una sesión caducada', async () => {
    const { recovery } = setup({ lookup: session({ expiresAt: new Date(now.getTime()) }) })

    await expect(recovery(refreshToken)).resolves.toEqual({ status: 'invalid' })
  })

  it.each([
    ['usuario inexistente', null],
    ['usuario inactivo', { _id: userId, isActive: false }],
  ])('rechaza %s', async (_name, user) => {
    const { recovery } = setup({ user })

    await expect(recovery(refreshToken)).resolves.toEqual({ status: 'invalid' })
  })

  it('falla si persistencia devuelve una sesión inconsistente', async () => {
    const { recovery } = setup({ lookup: session({ _id: 'no-es-un-id' }) })

    await expect(recovery(refreshToken)).rejects.toThrow(/Identificador|sesión|inconsistente/i)
  })

  it('falla si el CSRF persistido no tiene formato válido', async () => {
    const { recovery } = setup({ lookup: session({ csrfToken: 'incorrecto' }) })

    await expect(recovery(refreshToken)).rejects.toThrow(/CSRF/i)
  })

  it('propaga los fallos de persistencia', async () => {
    const findSessionByRefreshHash = vi.fn().mockRejectedValue(new Error('mongo caído'))
    const recovery = createCsrfRecovery({
      findSessionByRefreshHash,
      findUserById: vi.fn(),
      now: () => now,
    })

    await expect(recovery(refreshToken)).rejects.toThrow('mongo caído')
  })
})
