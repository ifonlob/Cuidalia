import { createHash } from 'node:crypto'
import { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import User from '../src/models/User.js'
import { activateInvitation, issueInvitation } from '../src/services/invitations.js'
import { hashPassword } from '../src/utils/password.js'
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

describe('activación de invitaciones (S4-13)', () => {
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

  const PASSWORD = 'una-clave-larga-15'

  async function invitedPending() {
    const pending = await createPendingUser({
      name: 'Luis Pendiente',
      email: 'luis@cuidalia.example',
      role: 'cuidador',
      companyId: COMPANY_ID,
    })
    const issued = await issueInvitation({ companyId: COMPANY_ID, userId: pending._id })
    return { pending, issued }
  }

  async function loginWorks(password) {
    return verifyLoginCredentials(
      { email: 'luis@cuidalia.example', password },
      findUserForLogin,
    )
  }

  it('activa la cuenta, fija la contraseña y conserva rol, empresa e identidad', async () => {
    const { pending, issued } = await invitedPending()

    const result = await activateInvitation({
      userId: pending._id, token: issued.token, password: PASSWORD,
    })

    expect(result).toEqual({ userId: pending._id })
    const stored = await User.findById(pending._id)
      .select('_id name email role companyId isActive activation +passwordHash')
      .lean()
    expect(stored).toMatchObject({
      name: 'Luis Pendiente', email: 'luis@cuidalia.example',
      role: 'cuidador', isActive: true,
    })
    expect(stored.companyId.equals(COMPANY_ID)).toBe(true)
    expect(stored.activation).toBeUndefined()
    expect(stored.passwordHash).toEqual(expect.any(String))
    expect(await loginWorks(PASSWORD)).not.toBeNull()
  })

  it('el token consumido no puede reutilizarse ni cambiar la contraseña', async () => {
    const { pending, issued } = await invitedPending()
    await activateInvitation({ userId: pending._id, token: issued.token, password: PASSWORD })

    await expect(activateInvitation({
      userId: pending._id, token: issued.token, password: 'otra-clave-larga-16',
    })).rejects.toMatchObject({ code: 'INVITATION_INVALID' })

    expect(await loginWorks(PASSWORD)).not.toBeNull()
    expect(await loginWorks('otra-clave-larga-16')).toBeNull()
  })

  it('rechaza token incorrecto, caducado o sustituido sin activar la cuenta', async () => {
    const { pending, issued } = await invitedPending()

    await expect(activateInvitation({
      userId: pending._id, token: 'A'.repeat(43), password: PASSWORD,
    })).rejects.toMatchObject({ code: 'INVITATION_INVALID' })

    const second = await issueInvitation({ companyId: COMPANY_ID, userId: pending._id })
    await expect(activateInvitation({
      userId: pending._id, token: issued.token, password: PASSWORD,
    })).rejects.toMatchObject({ code: 'INVITATION_INVALID' })

    await User.updateOne({ _id: pending._id }, { $set: { 'activation.expiresAt': new Date(Date.now() - 1000) } })
    await expect(activateInvitation({
      userId: pending._id, token: second.token, password: PASSWORD,
    })).rejects.toMatchObject({ code: 'INVITATION_INVALID' })

    const stored = await User.findById(pending._id).select('_id isActive +passwordHash').lean()
    expect(stored.isActive).toBe(false)
    expect(stored.passwordHash).toBeUndefined()
  })

  it('exige 15 caracteres y un máximo de 72 bytes UTF-8 en la contraseña nueva', async () => {
    const { pending, issued } = await invitedPending()

    await expect(activateInvitation({
      userId: pending._id, token: issued.token, password: '14-caracteres',
    })).rejects.toMatchObject({ code: 'INVALID_PASSWORD_POLICY' })
    await expect(activateInvitation({
      userId: pending._id, token: issued.token, password: 'ñ'.repeat(37),
    })).rejects.toMatchObject({ code: 'INVALID_PASSWORD_POLICY' })

    const stored = await User.findById(pending._id).select('_id isActive').lean()
    expect(stored.isActive).toBe(false)
  })

  it('ante dos activaciones simultáneas solo una prospera', async () => {
    const { pending, issued } = await invitedPending()
    const passwords = ['primera-clave-larga', 'segunda-clave-larga']

    const results = await Promise.allSettled(passwords.map((password) => activateInvitation({
      userId: pending._id, token: issued.token, password,
    })))

    const fulfilled = results.filter((r) => r.status === 'fulfilled')
    const rejected = results.filter((r) => r.status === 'rejected')
    expect(fulfilled).toHaveLength(1)
    expect(rejected).toHaveLength(1)
    expect(rejected[0].reason).toMatchObject({ code: 'INVITATION_INVALID' })

    const winner = passwords[results.findIndex((r) => r.status === 'fulfilled')]
    const loser = passwords[1 - results.findIndex((r) => r.status === 'fulfilled')]
    expect(await loginWorks(winner)).not.toBeNull()
    expect(await loginWorks(loser)).toBeNull()
  })
})

describe('concurrencia determinista de activaciones (S4-13)', () => {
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

  const PASSWORD = 'una-clave-larga-15'

  async function invitedPending() {
    const pending = await createPendingUser({
      name: 'Luis Pendiente',
      email: 'luis@cuidalia.example',
      role: 'cuidador',
      companyId: COMPANY_ID,
    })
    const issued = await issueInvitation({ companyId: COMPANY_ID, userId: pending._id })
    return { pending, issued }
  }

  function barrierHasher(parties) {
    let arrived = 0
    let release
    const gate = new Promise((resolve) => { release = resolve })
    return {
      async hashPasswordFn(password) {
        arrived += 1
        if (arrived === parties) release()
        await gate
        return hashPassword(password)
      },
      arrivedCount: () => arrived,
    }
  }

  it('ambas lecturas preceden a ambas escrituras y solo una activación gana', async () => {
    const { pending, issued } = await invitedPending()
    const barrier = barrierHasher(2)
    const passwords = ['primera-clave-larga', 'segunda-clave-larga']

    const results = await Promise.allSettled(passwords.map((password) => activateInvitation(
      { userId: pending._id, token: issued.token, password },
      { hashPasswordFn: barrier.hashPasswordFn },
    )))

    expect(barrier.arrivedCount()).toBe(2)
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
    expect(results.filter((r) => r.status === 'rejected')).toHaveLength(1)
    expect(results.find((r) => r.status === 'rejected').reason).toMatchObject({ code: 'INVITATION_INVALID' })

    const winner = passwords[results.findIndex((r) => r.status === 'fulfilled')]
    const loser = passwords[1 - results.findIndex((r) => r.status === 'fulfilled')]
    expect(await verifyLoginCredentials(
      { email: 'luis@cuidalia.example', password: winner }, findUserForLogin,
    )).not.toBeNull()
    expect(await verifyLoginCredentials(
      { email: 'luis@cuidalia.example', password: loser }, findUserForLogin,
    )).toBeNull()
  }, 15000)

  it('rechaza al expirar entre la lectura inicial y la escritura definitiva', async () => {
    const { pending, issued } = await invitedPending()
    const barrier = barrierHasher(1)

    const activation = activateInvitation(
      { userId: pending._id, token: issued.token, password: PASSWORD },
      { hashPasswordFn: barrier.hashPasswordFn },
    )
    await barrier.arrivedPromise?.catch(() => {})
    // Esperar hasta que la activación está pausada en el hash (ya leyó la invitación).
    while (barrier.arrivedCount() === 0) {
      await new Promise((resolve) => setImmediate(resolve))
    }
    await User.updateOne({ _id: pending._id }, { $set: { 'activation.expiresAt': new Date(Date.now() - 1000) } })

    await expect(activation).rejects.toMatchObject({ code: 'INVITATION_INVALID' })
    const stored = await User.findById(pending._id).select('_id isActive').lean()
    expect(stored.isActive).toBe(false)
  }, 15000)

  it('una renovación durante la activación en curso invalida al token anterior', async () => {
    const { pending, issued } = await invitedPending()
    const barrier = barrierHasher(1)

    const activation = activateInvitation(
      { userId: pending._id, token: issued.token, password: PASSWORD },
      { hashPasswordFn: barrier.hashPasswordFn },
    )
    while (barrier.arrivedCount() === 0) {
      await new Promise((resolve) => setImmediate(resolve))
    }
    await issueInvitation({ companyId: COMPANY_ID, userId: pending._id })

    await expect(activation).rejects.toMatchObject({ code: 'INVITATION_INVALID' })
  }, 15000)

  it('una renovación posterior a una activación confirmada se rechaza', async () => {
    const { pending, issued } = await invitedPending()
    await activateInvitation({ userId: pending._id, token: issued.token, password: PASSWORD })

    await expect(issueInvitation({ companyId: COMPANY_ID, userId: pending._id }))
      .rejects.toMatchObject({ code: 'INVALID_INVITATION_STATE' })
  })
})
