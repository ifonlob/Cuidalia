import bcrypt from 'bcrypt'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'

import { verifyLoginCredentials } from '../src/services/login.js'

const credentials = { email: 'cuidador@cuidalia.example', password: '  Clavé de prueba  ' }
let user

beforeAll(async () => {
  user = { isActive: true, passwordHash: await bcrypt.hash(credentials.password, 12) }
})
afterEach(() => vi.restoreAllMocks())

it('verifica con bcrypt real la contraseña intacta de una cuenta activa', async () => {
  const findUserForLogin = vi.fn().mockResolvedValue(user)
  expect(await verifyLoginCredentials(credentials, findUserForLogin)).toBe(user)
  expect(findUserForLogin).toHaveBeenCalledExactlyOnceWith(credentials.email)
})

it('no autentica una contraseña incorrecta', async () => {
  expect(await verifyLoginCredentials({ ...credentials, password: credentials.password.trim() }, async () => user)).toBeNull()
})

it('compara incluso si la cuenta está inactiva y no la autentica', async () => {
  const compare = vi.spyOn(bcrypt, 'compare')
  expect(await verifyLoginCredentials(credentials, async () => ({ ...user, isActive: false }))).toBeNull()
  expect(compare).toHaveBeenCalledExactlyOnceWith(credentials.password, user.passwordHash)
})

it('reutiliza un hash ficticio de coste 12 y nunca autentica una cuenta ausente', async () => {
  const compare = vi.spyOn(bcrypt, 'compare').mockResolvedValue(true)
  const hash = vi.spyOn(bcrypt, 'hash')
  const find = async () => null
  expect(await verifyLoginCredentials(credentials, find)).toBeNull()
  expect(await verifyLoginCredentials(credentials, find)).toBeNull()
  const dummy = compare.mock.calls[0]?.[1]
  expect(bcrypt.getRounds(dummy)).toBe(12)
  expect(compare.mock.calls).toEqual([[credentials.password, dummy], [credentials.password, dummy]])
  expect(hash).not.toHaveBeenCalled()
})
