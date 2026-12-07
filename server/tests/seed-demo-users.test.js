import bcrypt from 'bcrypt'
import { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import User from '../src/models/User.js'
import {
  DEMO_COMPANY_ID,
  DEMO_PASSWORD,
  DEMO_USERS,
  seedDemoUsers,
} from '../src/seeds/demoUsers.js'
import { findUserForLogin } from '../src/services/users.js'
import { verifyPassword } from '../src/utils/password.js'
import {
  clearCollections,
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

describe('seed de usuarios de demostración', () => {
  beforeAll(async () => {
    await connectTestDatabase('seed')
    await User.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(User)
  })

  it('crea los cuatro usuarios ficticios una sola vez', async () => {
    const first = await seedDemoUsers()

    expect(first).toEqual({ created: 4, existing: 0 })
    expect(await User.countDocuments({})).toBe(4)

    const second = await seedDemoUsers()

    expect(second).toEqual({ created: 0, existing: 4 })
    expect(await User.countDocuments({})).toBe(4)
  })

  it('mantiene una empresa común, roles y estado activo esperados', async () => {
    await seedDemoUsers()

    const users = await User.find({}).lean()

    expect(users).toHaveLength(4)
    expect(users.every((user) => user.companyId.equals(DEMO_COMPANY_ID))).toBe(true)
    expect(users.every((user) => user.companyId instanceof Types.ObjectId)).toBe(true)
    expect(users.filter((user) => user.role === 'coordinador' && user.isActive)).toHaveLength(1)
    expect(users.filter((user) => user.role === 'cuidador' && user.isActive)).toHaveLength(2)
    expect(users.filter((user) => !user.isActive)).toHaveLength(1)
  })

  it('normaliza los emails y no los duplica', async () => {
    await seedDemoUsers()

    const expectedEmails = DEMO_USERS.map((user) => user.email)
    const users = await User.find({ email: { $in: expectedEmails } }).lean()

    expect(users).toHaveLength(expectedEmails.length)
    expect(users.map((user) => user.email).sort()).toEqual([...expectedEmails].sort())
    expect(
      users.every((user) => user.email === user.email.trim().toLowerCase()),
    ).toBe(true)
  })

  it('permite verificar la contraseña ficticia con coste 12', async () => {
    await seedDemoUsers()

    const user = await findUserForLogin('coordinacion@cuidalia.example')

    expect(user).not.toBeNull()
    expect(bcrypt.getRounds(user.passwordHash)).toBe(12)
    await expect(verifyPassword(DEMO_PASSWORD, user.passwordHash)).resolves.toBe(true)
  })

  it('no sobrescribe cuentas existentes al repetir el seed', async () => {
    await seedDemoUsers()
    await User.updateOne(
      { email: 'coordinacion@cuidalia.example' },
      { $set: { name: 'Nombre conservado' } },
    )

    await seedDemoUsers()

    const user = await User.findOne({ email: 'coordinacion@cuidalia.example' }).lean()
    expect(user.name).toBe('Nombre conservado')
  })

  it('no expone contraseñas ni hashes en los datos de fixture', () => {
    expect(DEMO_USERS.every((user) => !('password' in user))).toBe(true)
    expect(DEMO_USERS.every((user) => !('passwordHash' in user))).toBe(true)
  })
})
