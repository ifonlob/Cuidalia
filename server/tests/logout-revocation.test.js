import { Types } from 'mongoose'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { createLogout } from '../src/services/logout.js'

const now = 1_800_000_000_000
const id = new Types.ObjectId()
const input = { sessionId: String(id), refreshToken: Buffer.alloc(32, 7).toString('base64url'), csrfToken: 'csrf-ficticio' }
const session = { _id: id, expiresAt: new Date(now + 1000), revokedAt: null, csrfToken: input.csrfToken }
beforeEach(() => vi.spyOn(Date, 'now').mockReturnValue(now))
afterEach(() => vi.restoreAllMocks())

function setup() {
  return {
    findSessionByRefreshHash: vi.fn().mockResolvedValue({ ...session, match: 'current' }),
    revokeSession: vi.fn().mockResolvedValue({ status: 'revoked', sessionId: id }),
    validateCsrf: vi.fn().mockResolvedValue(true),
  }
}

it.each(['current', 'consumed'])('valida CSRF y revoca la sesión identificada por huella %s', async (match) => {
  const deps = setup()
  deps.findSessionByRefreshHash.mockResolvedValue({ ...session, match })
  deps.revokeSession.mockImplementationOnce(async (...args) => {
    expect(deps.validateCsrf).toHaveBeenCalledExactlyOnceWith(input.csrfToken, session.csrfToken)
    expect(args).toEqual([id, 'logout'])
    return { status: 'revoked', sessionId: id }
  })
  expect(await createLogout(deps)(input)).toEqual({ kind: 'done' })
  expect(deps.revokeSession).toHaveBeenCalledTimes(1)
})

it('mismatch precede a CSRF y no revoca ni revela la sesión', async () => {
  const deps = setup()
  expect(await createLogout(deps)({ ...input, sessionId: String(new Types.ObjectId()) })).toEqual({ kind: 'mismatch' })
  expect(deps.validateCsrf).not.toHaveBeenCalled()
  expect(deps.revokeSession).not.toHaveBeenCalled()
})

it('CSRF incorrecto no revoca', async () => {
  const deps = setup()
  deps.validateCsrf.mockResolvedValue(false)
  expect(await createLogout(deps)(input)).toEqual({ kind: 'csrf_invalid' })
  expect(deps.revokeSession).not.toHaveBeenCalled()
})

it('logout repetido no cambia la revocación confirmada', async () => {
  const deps = setup()
  deps.revokeSession.mockImplementationOnce(async () => {
    deps.findSessionByRefreshHash.mockResolvedValue({ ...session, revokedAt: new Date(now), match: 'consumed' })
    return { status: 'revoked', sessionId: id }
  })
  const logout = createLogout(deps)
  expect(await logout(input)).toEqual({ kind: 'done' })
  expect(await logout(input)).toEqual({ kind: 'done' })
  expect(deps.revokeSession).toHaveBeenCalledTimes(1)
  expect(deps.validateCsrf).toHaveBeenCalledTimes(1)
})

it('vuelve a leer cuando otra operación revoca primero', async () => {
  const deps = setup()
  deps.revokeSession.mockResolvedValue({ status: 'not_revoked', reason: 'already_revoked' })
  deps.findSessionByRefreshHash.mockResolvedValueOnce({ ...session, match: 'current' })
    .mockResolvedValueOnce({ ...session, revokedAt: new Date(now), match: 'consumed' })
  expect(await createLogout(deps)(input)).toEqual({ kind: 'done' })
  expect(deps.findSessionByRefreshHash).toHaveBeenCalledTimes(2)
})

it('no supone éxito si la escritura no se aplica y la sesión sigue activa', async () => {
  const deps = setup()
  deps.revokeSession.mockResolvedValue({ status: 'not_revoked', reason: 'condition_not_met' })
  await expect(createLogout(deps)(input)).rejects.toThrow()
  expect(deps.findSessionByRefreshHash).toHaveBeenCalledTimes(2)
})

it.each(['findSessionByRefreshHash', 'revokeSession'])('no supone éxito si falla %s', async (operation) => {
  const deps = setup()
  deps[operation].mockRejectedValue(new Error('persistencia-ficticia'))
  await expect(createLogout(deps)(input)).rejects.toThrow('persistencia-ficticia')
})

it.each([undefined, null, {}, 1, { status: 'revoked', sessionId: new Types.ObjectId() }])('no trata como confirmación un resultado inesperado de escritura', async (value) => {
  const deps = setup()
  deps.revokeSession.mockResolvedValue(value)
  await expect(createLogout(deps)(input)).rejects.toThrow()
})
