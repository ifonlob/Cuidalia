import { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import User from '../src/models/User.js'
import { createUser, findUserById, findUserForLogin } from '../src/services/users.js'
import {
  COMPANY_ID,
  DEMO_PASSWORD_HASH,
  userData,
} from './helpers/persistence-fixtures.js'
import {
  clearCollections,
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

describe('persistencia de usuarios', () => {
  beforeAll(async () => {
    await connectTestDatabase('users')
    await User.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(User)
  })

  it('declara un índice único global sobre email', async () => {
    const indexes = await User.collection.indexes()

    expect(indexes).toContainEqual(
      expect.objectContaining({ key: { email: 1 }, unique: true }),
    )
  })

  it('normaliza el email y devuelve solo campos públicos al crear', async () => {
    const user = await createUser(userData({ email: '  Ana@Example.COM ' }))

    expect(user).toMatchObject({
      name: 'Ana Demo',
      email: 'ana@example.com',
      role: 'cuidador',
      isActive: true,
    })
    expect(user._id).toBeInstanceOf(Types.ObjectId)
    expect(user.companyId).toBeInstanceOf(Types.ObjectId)
    expect(user).not.toHaveProperty('passwordHash')
  })

  it('rechaza un email duplicado con el error de unicidad de MongoDB', async () => {
    await createUser(userData())

    await expect(
      createUser(userData({ email: ' ANA@CUIDALIA.EXAMPLE ' })),
    ).rejects.toMatchObject({ code: 11000 })
  })

  it('converge a un solo usuario con creaciones concurrentes', async () => {
    const results = await Promise.allSettled([
      createUser(userData()),
      createUser(userData({ email: ' ANA@CUIDALIA.EXAMPLE ' })),
    ])

    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1)
    expect(await User.countDocuments({ email: 'ana@cuidalia.example' })).toBe(1)
  })

  it('encuentra al usuario para login con el hash seleccionado', async () => {
    await createUser(userData())

    const user = await findUserForLogin(' Ana@Cuidalia.Example ')

    expect(user).toMatchObject({
      email: 'ana@cuidalia.example',
      passwordHash: DEMO_PASSWORD_HASH,
      role: 'cuidador',
      isActive: true,
    })
    expect(user._id).toBeInstanceOf(Types.ObjectId)
    expect(user.companyId).toBeInstanceOf(Types.ObjectId)
  })

  it('devuelve null para un email desconocido', async () => {
    await expect(findUserForLogin('desconocido@cuidalia.example')).resolves.toBeNull()
  })

  it('devuelve la cuenta inactiva para que el login la rechace', async () => {
    await createUser(userData({ isActive: false }))

    const user = await findUserForLogin('ana@cuidalia.example')

    expect(user).toMatchObject({ isActive: false })
  })

  it('busca por id sin exponer el hash', async () => {
    const created = await createUser(userData({ isActive: false }))

    const user = await findUserById(created._id)

    expect(user).toEqual({
      _id: created._id,
      name: 'Ana Demo',
      email: 'ana@cuidalia.example',
      role: 'cuidador',
      companyId: COMPANY_ID,
      isActive: false,
    })
    expect(user._id).toBeInstanceOf(Types.ObjectId)
    expect(user.companyId).toBeInstanceOf(Types.ObjectId)
    expect(user).not.toHaveProperty('passwordHash')
  })

  it('devuelve null si el usuario no existe', async () => {
    await expect(findUserById(new Types.ObjectId())).resolves.toBeNull()
  })

  it('rechaza roles fuera del enum', async () => {
    await expect(createUser(userData({ role: 'familiar' }))).rejects.toThrow()
  })

  it('no vuelve a hashear el passwordHash recibido', async () => {
    const user = await createUser(userData())

    const forLogin = await findUserForLogin(user.email)

    expect(forLogin.passwordHash).toBe(DEMO_PASSWORD_HASH)
  })
})
