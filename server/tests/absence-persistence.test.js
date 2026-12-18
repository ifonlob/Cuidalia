import mongoose, { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { connectDB, disconnectDB } from '../src/config/db.js'
import CaregiverAbsence from '../src/models/CaregiverAbsence.js'
import User from '../src/models/User.js'
import { createAbsence } from '../src/services/absences.js'
import {
  COMPANY_ID,
  OTHER_COMPANY_ID,
  absenceData,
  userData,
} from './helpers/persistence-fixtures.js'
import {
  clearCollections,
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

describe('persistencia de bajas de cuidador', () => {
  beforeAll(async () => {
    await connectTestDatabase('absence_persistence')
    await CaregiverAbsence.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(CaregiverAbsence, User)
  })

  it('guarda la baja B1 conservando exactamente los instantes UTC', async () => {
    const absence = await CaregiverAbsence.create(absenceData())

    expect(absence.startAt.toISOString()).toBe('2027-01-14T08:00:00.000Z')
    expect(absence.endAt.toISOString()).toBe('2027-01-14T11:00:00.000Z')
    expect(absence.createdAt).toBeInstanceOf(Date)
    expect(absence.updatedAt).toBeInstanceOf(Date)
  })

  it('ignora campos clínicos ajenos al intervalo operativo', async () => {
    const absence = await CaregiverAbsence.create(
      absenceData({ diagnosis: 'diagnóstico ficticio' }),
    )

    expect(absence.toObject()).not.toHaveProperty('diagnosis')
  })

  it.each(['companyId', 'caregiverId', 'recordedById', 'startAt', 'endAt'])(
    'rechaza una baja sin %s',
    async (field) => {
      await expect(
        CaregiverAbsence.create(absenceData({ [field]: undefined })),
      ).rejects.toThrow()

      expect(await CaregiverAbsence.countDocuments({})).toBe(0)
    },
  )

  it.each(['companyId', 'caregiverId', 'recordedById'])(
    'rechaza un identificador no válido en %s',
    async (field) => {
      await expect(
        CaregiverAbsence.create(absenceData({ [field]: 'no-es-un-object-id' })),
      ).rejects.toThrow()

      expect(await CaregiverAbsence.countDocuments({})).toBe(0)
    },
  )

  it.each(['startAt', 'endAt'])(
    'rechaza una fecha inválida en %s',
    async (field) => {
      await expect(
        CaregiverAbsence.create(absenceData({ [field]: new Date('no-es-fecha') })),
      ).rejects.toThrow()

      expect(await CaregiverAbsence.countDocuments({})).toBe(0)
    },
  )

  it.each([
    ['igual al inicio', new Date('2027-01-14T08:00:00.000Z')],
    ['anterior al inicio', new Date('2027-01-14T07:00:00.000Z')],
  ])('rechaza un endAt %s sin guardar la baja', async (_label, endAt) => {
    await expect(CaregiverAbsence.create(absenceData({ endAt }))).rejects.toThrow(
      'endAt debe ser posterior a startAt.',
    )

    expect(await CaregiverAbsence.countDocuments({})).toBe(0)
  })

  it('declara en MongoDB el índice compuesto empresa, cuidador e inicio sin unicidad', async () => {
    const indexes = await CaregiverAbsence.collection.indexes()

    expect(indexes).toContainEqual(
      expect.objectContaining({
        key: { companyId: 1, caregiverId: 1, startAt: 1 },
      }),
    )
    const absenceIndex = indexes.find(
      (index) =>
        index.key.companyId === 1 &&
        index.key.caregiverId === 1 &&
        index.key.startAt === 1,
    )
    expect(absenceIndex.unique).not.toBe(true)
    expect(absenceIndex.expireAfterSeconds).toBeUndefined()
  })

  describe('createAbsence', () => {
    async function createUser(email, overrides = {}) {
      return User.create(userData({ email, ...overrides }))
    }

    async function fixtures() {
      const caregiver = await createUser('cuidador@cuidalia.example', {
        role: 'cuidador',
      })
      const author = await createUser('coordinacion@cuidalia.example', {
        role: 'coordinador',
      })
      return { caregiver, author }
    }

    function input({ caregiver, author }, overrides = {}) {
      return {
        companyId: COMPANY_ID,
        caregiverId: caregiver._id,
        recordedById: author._id,
        startAt: new Date('2027-01-14T08:00:00.000Z'),
        endAt: new Date('2027-01-14T11:00:00.000Z'),
        ...overrides,
      }
    }

    it('crea la baja B1 y la confirma en MongoDB', async () => {
      const users = await fixtures()

      const created = await createAbsence(input(users))

      expect(created).toMatchObject({
        companyId: COMPANY_ID,
        caregiverId: users.caregiver._id,
        recordedById: users.author._id,
      })
      expect(created.startAt.toISOString()).toBe('2027-01-14T08:00:00.000Z')
      expect(created.endAt.toISOString()).toBe('2027-01-14T11:00:00.000Z')

      const stored = await CaregiverAbsence.findById(created._id).lean()
      expect(stored).not.toBeNull()
      expect(stored.caregiverId).toEqual(users.caregiver._id)
      expect(await CaregiverAbsence.countDocuments({})).toBe(1)
    })

    it('rechaza un cuidador inexistente sin guardar la baja', async () => {
      const users = await fixtures()
      const ghost = { _id: new Types.ObjectId() }

      await expect(
        createAbsence(input({ caregiver: ghost, author: users.author })),
      ).rejects.toMatchObject({ code: 'REFERENCE_NOT_FOUND' })

      expect(await CaregiverAbsence.countDocuments({})).toBe(0)
    })

    it('rechaza un cuidador inactivo de la empresa', async () => {
      const caregiver = await createUser('inactivo@cuidalia.example', {
        role: 'cuidador',
        isActive: false,
      })
      const author = await createUser('coordinacion@cuidalia.example', {
        role: 'coordinador',
      })

      await expect(createAbsence(input({ caregiver, author }))).rejects.toMatchObject({
        code: 'INACTIVE_CAREGIVER',
      })

      expect(await CaregiverAbsence.countDocuments({})).toBe(0)
    })

    it('rechaza un titular sin rol cuidador', async () => {
      const caregiver = await createUser('titular@cuidalia.example', {
        role: 'coordinador',
      })
      const author = await createUser('coordinacion@cuidalia.example', {
        role: 'coordinador',
      })

      await expect(createAbsence(input({ caregiver, author }))).rejects.toMatchObject({
        code: 'INVALID_CAREGIVER_ROLE',
      })

      expect(await CaregiverAbsence.countDocuments({})).toBe(0)
    })

    it('rechaza un cuidador de otra empresa', async () => {
      const caregiver = await createUser('ajeno@cuidalia.example', {
        role: 'cuidador',
        companyId: OTHER_COMPANY_ID,
      })
      const author = await createUser('coordinacion@cuidalia.example', {
        role: 'coordinador',
      })

      await expect(createAbsence(input({ caregiver, author }))).rejects.toMatchObject({
        code: 'REFERENCE_COMPANY_MISMATCH',
      })

      expect(await CaregiverAbsence.countDocuments({})).toBe(0)
    })

    it('rechaza un autor inexistente sin guardar la baja', async () => {
      const users = await fixtures()
      const ghost = { _id: new Types.ObjectId() }

      await expect(
        createAbsence(input({ caregiver: users.caregiver, author: ghost })),
      ).rejects.toMatchObject({ code: 'REFERENCE_NOT_FOUND' })

      expect(await CaregiverAbsence.countDocuments({})).toBe(0)
    })

    it('rechaza un autor de otra empresa', async () => {
      const users = await fixtures()
      const author = await createUser('externo@cuidalia.example', {
        role: 'coordinador',
        companyId: OTHER_COMPANY_ID,
      })

      await expect(
        createAbsence(input({ caregiver: users.caregiver, author })),
      ).rejects.toMatchObject({ code: 'REFERENCE_COMPANY_MISMATCH' })

      expect(await CaregiverAbsence.countDocuments({})).toBe(0)
    })

    it('rechaza un autor sin rol coordinador', async () => {
      const users = await fixtures()
      const author = await createUser('autor@cuidalia.example', {
        role: 'cuidador',
      })

      await expect(
        createAbsence(input({ caregiver: users.caregiver, author })),
      ).rejects.toMatchObject({ code: 'INVALID_AUTHOR_ROLE' })

      expect(await CaregiverAbsence.countDocuments({})).toBe(0)
    })

    it('rechaza un autor inactivo', async () => {
      const users = await fixtures()
      const author = await createUser('inactivo-autor@cuidalia.example', {
        role: 'coordinador',
        isActive: false,
      })

      await expect(
        createAbsence(input({ caregiver: users.caregiver, author })),
      ).rejects.toMatchObject({ code: 'INACTIVE_AUTHOR' })

      expect(await CaregiverAbsence.countDocuments({})).toBe(0)
    })

    it('propaga el fallo de conexión sin convertirlo en rechazo de dominio', async () => {
      const users = await fixtures()
      const database = mongoose.connection.name
      const base = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(
        /\/+$/,
        '',
      )

      await disconnectDB()
      try {
        await expect(createAbsence(input(users))).rejects.toBeInstanceOf(
          mongoose.mongo.MongoNotConnectedError,
        )
      } finally {
        await connectDB(`${base}/${database}`)
      }
    }, 20000)
  })
})
