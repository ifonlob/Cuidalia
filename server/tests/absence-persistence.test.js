import mongoose, { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { connectDB, disconnectDB } from '../src/config/db.js'
import AssistedPerson from '../src/models/AssistedPerson.js'
import CaregiverAbsence from '../src/models/CaregiverAbsence.js'
import User from '../src/models/User.js'
import Visit from '../src/models/Visit.js'
import {
  createAbsence,
  listVisitsAffectedByAbsences,
} from '../src/services/absences.js'
import { createVisit } from '../src/services/visits.js'
import {
  COMPANY_ID,
  OTHER_COMPANY_ID,
  absenceData,
  assistedPersonData,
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
    await AssistedPerson.syncIndexes()
    await CaregiverAbsence.syncIndexes()
    await Visit.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(CaregiverAbsence, Visit, AssistedPerson, User)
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

  // B1: baja 09:00-12:00 Europe/Madrid = 08:00-11:00Z del 14/01/2027.
  describe('listVisitsAffectedByAbsences', () => {
    async function scenario() {
      const person = await AssistedPerson.create(assistedPersonData())
      const caregiver = await User.create(
        userData({ email: 'afectado@cuidalia.example', role: 'cuidador' }),
      )
      const author = await User.create(
        userData({ email: 'coordinacion@cuidalia.example', role: 'coordinador' }),
      )
      const absence = await createAbsence({
        companyId: COMPANY_ID,
        caregiverId: caregiver._id,
        recordedById: author._id,
        startAt: new Date('2027-01-14T08:00:00.000Z'),
        endAt: new Date('2027-01-14T11:00:00.000Z'),
      })
      return { person, caregiver, author, absence }
    }

    async function addVisit(s, startAt, endAt, overrides = {}) {
      return createVisit({
        companyId: COMPANY_ID,
        assistedPersonId: s.person._id,
        caregiverId: s.caregiver._id,
        startAt: new Date(startAt),
        endAt: new Date(endAt),
        ...overrides,
      })
    }

    it('devuelve V1 y excluye las visitas adyacentes a la baja B1', async () => {
      const s = await scenario()
      // V1: 08:30-09:30 Madrid (07:30-08:30Z): solapa el inicio de la baja.
      const v1 = await addVisit(s, '2027-01-14T07:30:00.000Z', '2027-01-14T08:30:00.000Z')
      // V2a: 08:00-09:00 Madrid: termina justo cuando empieza la baja.
      await addVisit(s, '2027-01-14T07:00:00.000Z', '2027-01-14T08:00:00.000Z')
      // V3: 12:00-13:00 Madrid: empieza justo cuando termina la baja.
      await addVisit(s, '2027-01-14T11:00:00.000Z', '2027-01-14T12:00:00.000Z')

      const affected = await listVisitsAffectedByAbsences(
        COMPANY_ID,
        s.caregiver._id,
      )

      expect(affected.map((visit) => String(visit._id))).toEqual([String(v1._id)])
    })

    it('incluye visitas contenidas en la baja y que la contienen', async () => {
      const s = await scenario()
      const inside = await addVisit(
        s,
        '2027-01-14T09:00:00.000Z',
        '2027-01-14T10:00:00.000Z',
      )
      const spanning = await addVisit(
        s,
        '2027-01-14T07:00:00.000Z',
        '2027-01-14T12:00:00.000Z',
      )
      await addVisit(s, '2027-01-14T12:00:00.000Z', '2027-01-14T13:00:00.000Z')

      const affected = await listVisitsAffectedByAbsences(
        COMPANY_ID,
        s.caregiver._id,
      )

      expect(affected.map((visit) => String(visit._id)).sort()).toEqual(
        [inside._id, spanning._id].map(String).sort(),
      )
    })

    it('excluye visitas de otra empresa y de otro cuidador de la empresa', async () => {
      const s = await scenario()
      const own = await addVisit(
        s,
        '2027-01-14T09:00:00.000Z',
        '2027-01-14T10:00:00.000Z',
      )

      const otherPerson = await AssistedPerson.create(
        assistedPersonData({ name: 'Otra Persona', companyId: OTHER_COMPANY_ID }),
      )
      const otherCaregiver = await User.create(
        userData({
          email: 'otra-empresa@cuidalia.example',
          role: 'cuidador',
          companyId: OTHER_COMPANY_ID,
        }),
      )
      await createVisit({
        companyId: OTHER_COMPANY_ID,
        assistedPersonId: otherPerson._id,
        caregiverId: otherCaregiver._id,
        startAt: new Date('2027-01-14T09:00:00.000Z'),
        endAt: new Date('2027-01-14T10:00:00.000Z'),
      })

      const colleague = await User.create(
        userData({ email: 'companero@cuidalia.example', role: 'cuidador' }),
      )
      await addVisit(
        s,
        '2027-01-14T09:00:00.000Z',
        '2027-01-14T10:00:00.000Z',
        { caregiverId: colleague._id },
      )

      const affected = await listVisitsAffectedByAbsences(
        COMPANY_ID,
        s.caregiver._id,
      )

      expect(affected.map((visit) => String(visit._id))).toEqual([String(own._id)])
      expect(JSON.stringify(affected)).not.toContain('Otra Persona')
      expect(JSON.stringify(affected)).not.toContain('otra-empresa@cuidalia.example')
    })

    it('devuelve V1 una sola vez aunque dos bajas solapadas la afecten', async () => {
      const s = await scenario()
      await createAbsence({
        companyId: COMPANY_ID,
        caregiverId: s.caregiver._id,
        recordedById: s.author._id,
        startAt: new Date('2027-01-14T09:00:00.000Z'),
        endAt: new Date('2027-01-14T12:00:00.000Z'),
      })
      const v1 = await addVisit(
        s,
        '2027-01-14T09:30:00.000Z',
        '2027-01-14T10:30:00.000Z',
      )

      const affected = await listVisitsAffectedByAbsences(
        COMPANY_ID,
        s.caregiver._id,
      )

      expect(affected.map((visit) => String(visit._id))).toEqual([String(v1._id)])
    })

    it('devuelve una lista vacía si el cuidador no tiene bajas', async () => {
      const caregiver = await User.create(
        userData({ email: 'sin-bajas@cuidalia.example', role: 'cuidador' }),
      )
      const person = await AssistedPerson.create(assistedPersonData())
      await createVisit({
        companyId: COMPANY_ID,
        assistedPersonId: person._id,
        caregiverId: caregiver._id,
        startAt: new Date('2027-01-14T09:00:00.000Z'),
        endAt: new Date('2027-01-14T10:00:00.000Z'),
      })

      await expect(
        listVisitsAffectedByAbsences(COMPANY_ID, caregiver._id),
      ).resolves.toEqual([])
      await expect(
        listVisitsAffectedByAbsences(COMPANY_ID, new Types.ObjectId()),
      ).resolves.toEqual([])
    })

    it('devuelve solo los campos del servicio y los nombres de las referencias', async () => {
      const s = await scenario()
      await addVisit(s, '2027-01-14T09:00:00.000Z', '2027-01-14T10:00:00.000Z')

      const affected = await listVisitsAffectedByAbsences(
        COMPANY_ID,
        s.caregiver._id,
      )

      expect(Object.keys(affected[0]).sort()).toEqual([
        '_id',
        'assistedPerson',
        'caregiver',
        'companyId',
        'endAt',
        'startAt',
        'status',
      ])
      expect(affected[0].assistedPerson).toEqual({ name: 'Ana Ejemplo' })
      expect(affected[0].caregiver).toEqual({
        _id: s.caregiver._id,
        name: 'Ana Demo',
      })
      expect(JSON.stringify(affected)).not.toContain('passwordHash')
      expect(JSON.stringify(affected)).not.toContain('@cuidalia.example')
    })

    it('no expone el nombre de un cuidador ajeno en una visita incoherente', async () => {
      const s = await scenario()
      const intruder = await User.create(
        userData({
          email: 'intruso@cuidalia.example',
          role: 'cuidador',
          companyId: OTHER_COMPANY_ID,
        }),
      )
      // Fixture incoherente creado por bypass de los servicios: la misma
      // defensa que listVisitsByCompanyInPeriod debe anular el nombre.
      await CaregiverAbsence.create({
        companyId: COMPANY_ID,
        caregiverId: intruder._id,
        recordedById: s.author._id,
        startAt: new Date('2027-01-14T08:00:00.000Z'),
        endAt: new Date('2027-01-14T11:00:00.000Z'),
      })
      await Visit.create({
        companyId: COMPANY_ID,
        assistedPersonId: s.person._id,
        caregiverId: intruder._id,
        startAt: new Date('2027-01-14T09:00:00.000Z'),
        endAt: new Date('2027-01-14T10:00:00.000Z'),
      })

      const affected = await listVisitsAffectedByAbsences(
        COMPANY_ID,
        intruder._id,
      )

      expect(affected).toHaveLength(1)
      expect(affected[0].caregiver).toBeNull()
      expect(JSON.stringify(affected)).not.toContain('intruso@cuidalia.example')
    })

    it('propaga el fallo de conexión sin devolver una lista vacía', async () => {
      const s = await scenario()
      const database = mongoose.connection.name
      const base = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(
        /\/+$/,
        '',
      )

      await disconnectDB()
      try {
        await expect(
          listVisitsAffectedByAbsences(COMPANY_ID, s.caregiver._id),
        ).rejects.toBeInstanceOf(mongoose.mongo.MongoNotConnectedError)
      } finally {
        await connectDB(`${base}/${database}`)
      }
    }, 20000)
  })
})
