import { createHash } from 'node:crypto'
import { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import User from '../src/models/User.js'
import { issueInvitation } from '../src/services/invitations.js'
import { verifyLoginCredentials } from '../src/services/login.js'
import {
  createPendingUser,
  createUser,
  findUserById,
  findUserForLogin,
} from '../src/services/users.js'
import { COMPANY_ID, DEMO_PASSWORD, userData } from './helpers/persistence-fixtures.js'
import {
  clearCollections,
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

describe('identidades pendientes de activación (S4-13)', () => {
  beforeAll(async () => {
    await connectTestDatabase('invitation_persistence')
    await User.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(User)
  })

  it('persiste una cuenta pendiente sin contraseña ni invitación emitida', async () => {
    const pending = await createPendingUser({
      name: 'Luis Pendiente',
      email: '  LUIS@cuidalia.example ',
      role: 'cuidador',
      companyId: COMPANY_ID,
    })

    expect(pending).toMatchObject({
      name: 'Luis Pendiente',
      email: 'luis@cuidalia.example',
      role: 'cuidador',
      isActive: false,
    })
    expect(pending).not.toHaveProperty('passwordHash')
    expect(pending).not.toHaveProperty('activation')

    const stored = await User.findById(pending._id)
      .select('_id isActive passwordHash activation.companyId')
      .lean()
    expect(stored.isActive).toBe(false)
    expect(stored.passwordHash).toBeUndefined()
  })

  it('rechaza el login de una cuenta pendiente igual que el de una inexistente', async () => {
    await createPendingUser({
      name: 'Luis Pendiente',
      email: 'luis@cuidalia.example',
      role: 'cuidador',
      companyId: COMPANY_ID,
    })

    await expect(
      verifyLoginCredentials(
        { email: 'luis@cuidalia.example', password: DEMO_PASSWORD },
        findUserForLogin,
      ),
    ).resolves.toBeNull()
    await expect(
      verifyLoginCredentials(
        { email: 'nadie@cuidalia.example', password: DEMO_PASSWORD },
        findUserForLogin,
      ),
    ).resolves.toBeNull()
  })

  it('mantiene el login de una cuenta activa existente', async () => {
    await createUser(userData())

    const user = await verifyLoginCredentials(
      { email: 'ana@cuidalia.example', password: DEMO_PASSWORD },
      findUserForLogin,
    )

    expect(user).toMatchObject({ email: 'ana@cuidalia.example', isActive: true })
  })

  it('sigue exigiendo contraseña a una cuenta que no está pendiente', async () => {
    await expect(
      User.create({
        name: 'Sin Contraseña',
        email: 'sin@cuidalia.example',
        role: 'cuidador',
        companyId: COMPANY_ID,
        isActive: true,
      }),
    ).rejects.toThrow()

    expect(await User.countDocuments({})).toBe(0)
  })

  it('bloquea un email duplicado entre cuenta pendiente y activa', async () => {
    await createPendingUser({
      name: 'Luis Pendiente',
      email: 'luis@cuidalia.example',
      role: 'cuidador',
      companyId: COMPANY_ID,
    })

    await expect(createUser(userData({ email: 'LUIS@cuidalia.example' }))).rejects.toMatchObject({
      code: 11000,
    })

    const publicUser = await findUserById(
      (await User.findOne({ email: 'luis@cuidalia.example' }).lean())._id,
    )
    expect(publicUser.isActive).toBe(false)
    expect(publicUser._id).toBeInstanceOf(Types.ObjectId)
  })
})

describe('emisión de invitaciones (S4-13)', () => {
  beforeAll(async () => {
    await connectTestDatabase('invitation_persistence')
    await User.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(User)
  })

  async function pendingIn(companyId = COMPANY_ID) {
    return createPendingUser({
      name: 'Luis Pendiente',
      email: 'luis@cuidalia.example',
      role: 'cuidador',
      companyId,
    })
  }

  it('emite un token cuyo SHA-256 queda persistido sin guardar el token', async () => {
    const pending = await pendingIn()
    const before = Date.now()

    const issued = await issueInvitation({ companyId: COMPANY_ID, userId: pending._id })

    expect(issued.token).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(issued.expiresAt.getTime()).toBeGreaterThanOrEqual(before + 23 * 3600_000)
    expect(issued.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 24 * 3600_000 + 5000)

    const stored = await User.findById(pending._id)
      .select('_id activation.state activation.expiresAt +activation.tokenHash')
      .lean()
    const expectedHash = createHash('sha256').update(issued.token).digest('hex')
    expect(stored.activation.tokenHash).toBe(expectedHash)
    expect(JSON.stringify(stored)).not.toContain(issued.token)
  })

  it('reemitir sustituye la huella anterior', async () => {
    const pending = await pendingIn()
    const first = await issueInvitation({ companyId: COMPANY_ID, userId: pending._id })
    const second = await issueInvitation({ companyId: COMPANY_ID, userId: pending._id })

    const stored = await User.findById(pending._id).select('+activation.tokenHash').lean()
    const secondHash = createHash('sha256').update(second.token).digest('hex')
    expect(second.token).not.toBe(first.token)
    expect(stored.activation.tokenHash).toBe(secondHash)
  })

  it('rechaza emitir para un usuario de otra empresa o inexistente', async () => {
    const other = await User.create(userData({
      email: 'otra@cuidalia.example', role: 'cuidador', companyId: new Types.ObjectId(),
    }))
    const foreignPending = await createPendingUser({
      name: 'Ajena', email: 'ajena@cuidalia.example', role: 'cuidador', companyId: other.companyId,
    })

    await expect(issueInvitation({ companyId: COMPANY_ID, userId: foreignPending._id }))
      .rejects.toMatchObject({ code: 'REFERENCE_NOT_FOUND' })
    await expect(issueInvitation({ companyId: COMPANY_ID, userId: new Types.ObjectId() }))
      .rejects.toMatchObject({ code: 'REFERENCE_NOT_FOUND' })
  })

  it('rechaza emitir para una cuenta activa sin modificarla', async () => {
    const active = await createUser(userData())

    await expect(issueInvitation({ companyId: COMPANY_ID, userId: active._id }))
      .rejects.toMatchObject({ code: 'INVALID_INVITATION_STATE' })

    const stored = await User.findById(active._id).select('_id activation').lean()
    expect(stored.activation).toBeUndefined()
  })
})
