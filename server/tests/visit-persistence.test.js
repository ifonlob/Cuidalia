import mongoose, { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { connectDB, disconnectDB } from '../src/config/db.js'
import AssistedPerson from '../src/models/AssistedPerson.js'
import User from '../src/models/User.js'
import Visit from '../src/models/Visit.js'
import { createVisit, listVisitsByCompanyInPeriod } from '../src/services/visits.js'
import {
  COMPANY_ID,
  OTHER_COMPANY_ID,
  assistedPersonData,
  userData,
  visitData,
} from './helpers/persistence-fixtures.js'
import {
  clearCollections,
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

describe('persistencia de visitas', () => {
  beforeAll(async () => {
    await connectTestDatabase('visit_persistence')
    await AssistedPerson.syncIndexes()
    await Visit.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(Visit, AssistedPerson, User)
  })

  it('guarda una persona atendida mínima recortando el nombre', async () => {
    const person = await AssistedPerson.create(
      assistedPersonData({ name: '  Ana Ejemplo  ' }),
    )

    expect(person.name).toBe('Ana Ejemplo')
    expect(person.companyId).toBeInstanceOf(Types.ObjectId)
    expect(person.createdAt).toBeInstanceOf(Date)
  })

  it('guarda una visita válida con status scheduled por defecto', async () => {
    const visit = await Visit.create(visitData())

    expect(visit.status).toBe('scheduled')
    expect(visit.startAt).toEqual(new Date('2026-12-07T08:00:00Z'))
    expect(visit.endAt).toEqual(new Date('2026-12-07T10:00:00Z'))
    expect(visit.createdAt).toBeInstanceOf(Date)
  })

  it.each([
    ['igual al inicio', new Date('2026-12-07T08:00:00Z')],
    ['anterior al inicio', new Date('2026-12-07T07:00:00Z')],
  ])('rechaza un endAt %s sin guardar la visita', async (_label, endAt) => {
    await expect(Visit.create(visitData({ endAt }))).rejects.toThrow(
      'endAt debe ser posterior a startAt',
    )

    expect(await Visit.countDocuments({})).toBe(0)
  })

  it('rechaza un status distinto de scheduled sin guardar la visita', async () => {
    await expect(Visit.create(visitData({ status: 'affected' }))).rejects.toThrow()

    expect(await Visit.countDocuments({})).toBe(0)
  })

  it('rechaza una visita sin companyId', async () => {
    await expect(
      Visit.create(visitData({ companyId: undefined })),
    ).rejects.toThrow()

    expect(await Visit.countDocuments({})).toBe(0)
  })

  it('declara el índice compuesto de empresa e inicio', async () => {
    const indexes = await Visit.collection.indexes()

    expect(indexes).toContainEqual(
      expect.objectContaining({ key: { companyId: 1, startAt: 1 } }),
    )
  })

  describe('createVisit', () => {
    async function createPerson(overrides = {}) {
      return AssistedPerson.create(assistedPersonData(overrides))
    }

    async function createCaregiver(overrides = {}) {
      return User.create(userData(overrides))
    }

    function visitInput(person, caregiver) {
      return {
        companyId: COMPANY_ID,
        assistedPersonId: person._id,
        caregiverId: caregiver._id,
        startAt: new Date('2026-12-07T08:00:00Z'),
        endAt: new Date('2026-12-07T10:00:00Z'),
      }
    }

    it('crea la visita cuando persona y cuidador son de su empresa', async () => {
      const person = await createPerson()
      const caregiver = await createCaregiver()

      const created = await createVisit(visitInput(person, caregiver))

      expect(created).toMatchObject({
        companyId: COMPANY_ID,
        assistedPersonId: person._id,
        caregiverId: caregiver._id,
        status: 'scheduled',
      })
      expect(created).not.toHaveProperty('passwordHash')
      expect(await Visit.countDocuments({})).toBe(1)
    })

    it('rechaza una persona atendida inexistente sin guardar la visita', async () => {
      const caregiver = await createCaregiver()
      const person = { _id: new Types.ObjectId() }

      await expect(createVisit(visitInput(person, caregiver))).rejects.toMatchObject({
        code: 'REFERENCE_NOT_FOUND',
      })

      expect(await Visit.countDocuments({})).toBe(0)
    })

    it('rechaza un cuidador inexistente sin guardar la visita', async () => {
      const person = await createPerson()
      const caregiver = { _id: new Types.ObjectId() }

      await expect(createVisit(visitInput(person, caregiver))).rejects.toMatchObject({
        code: 'REFERENCE_NOT_FOUND',
      })

      expect(await Visit.countDocuments({})).toBe(0)
    })

    it('rechaza una persona atendida de otra empresa sin guardar la visita', async () => {
      const person = await createPerson({ companyId: OTHER_COMPANY_ID })
      const caregiver = await createCaregiver()

      await expect(createVisit(visitInput(person, caregiver))).rejects.toMatchObject({
        code: 'REFERENCE_COMPANY_MISMATCH',
      })

      expect(await Visit.countDocuments({})).toBe(0)
    })

    it('rechaza un cuidador de otra empresa sin guardar la visita', async () => {
      const person = await createPerson()
      const caregiver = await createCaregiver({ companyId: OTHER_COMPANY_ID })

      await expect(createVisit(visitInput(person, caregiver))).rejects.toMatchObject({
        code: 'REFERENCE_COMPANY_MISMATCH',
      })

      expect(await Visit.countDocuments({})).toBe(0)
    })

    it('rechaza un usuario que no es cuidador sin guardar la visita', async () => {
      const person = await createPerson()
      const caregiver = await createCaregiver({ role: 'coordinador' })

      await expect(createVisit(visitInput(person, caregiver))).rejects.toMatchObject({
        code: 'INVALID_CAREGIVER_ROLE',
      })

      expect(await Visit.countDocuments({})).toBe(0)
    })
  })

  describe('listVisitsByCompanyInPeriod', () => {
    const FROM = new Date('2026-12-07T00:00:00Z')
    const TO = new Date('2026-12-08T00:00:00Z')

    async function createFixtures({
      companyId = COMPANY_ID,
      personName = 'Ana Ejemplo',
      caregiverName = 'Luis Ejemplo',
      caregiverEmail = 'luis@cuidalia.example',
    } = {}) {
      const person = await AssistedPerson.create(
        assistedPersonData({ name: personName, companyId }),
      )
      const caregiver = await User.create(
        userData({
          name: caregiverName,
          email: caregiverEmail,
          companyId,
          role: 'cuidador',
        }),
      )
      return { person, caregiver }
    }

    async function createScheduledVisit(fixtures, startAt, endAt) {
      return createVisit({
        companyId: fixtures.person.companyId,
        assistedPersonId: fixtures.person._id,
        caregiverId: fixtures.caregiver._id,
        startAt,
        endAt,
      })
    }

    it('devuelve solo las visitas que solapan el periodo, ordenadas por inicio', async () => {
      const fixtures = await createFixtures()

      await createScheduledVisit(
        fixtures,
        new Date('2026-12-06T22:00:00Z'),
        new Date('2026-12-07T00:00:00Z'),
      )
      await createScheduledVisit(
        fixtures,
        new Date('2026-12-07T08:00:00Z'),
        new Date('2026-12-07T10:00:00Z'),
      )
      await createScheduledVisit(
        fixtures,
        new Date('2026-12-06T23:00:00Z'),
        new Date('2026-12-07T01:00:00Z'),
      )
      await createScheduledVisit(
        fixtures,
        new Date('2026-12-08T00:00:00Z'),
        new Date('2026-12-08T02:00:00Z'),
      )
      await createScheduledVisit(
        fixtures,
        new Date('2026-12-08T03:00:00Z'),
        new Date('2026-12-08T04:00:00Z'),
      )

      const visits = await listVisitsByCompanyInPeriod(COMPANY_ID, FROM, TO)

      expect(visits.map((visit) => visit.startAt.toISOString())).toEqual([
        '2026-12-06T23:00:00.000Z',
        '2026-12-07T08:00:00.000Z',
      ])
    })

    it('no devuelve visitas de otra empresa en el mismo periodo', async () => {
      const own = await createFixtures()
      const other = await createFixtures({
        companyId: OTHER_COMPANY_ID,
        personName: 'Otra Persona',
        caregiverName: 'Otro Cuidador',
        caregiverEmail: 'otro@cuidalia.example',
      })
      const ownVisit = await createScheduledVisit(
        own,
        new Date('2026-12-07T08:00:00Z'),
        new Date('2026-12-07T10:00:00Z'),
      )
      await createScheduledVisit(
        other,
        new Date('2026-12-07T08:00:00Z'),
        new Date('2026-12-07T10:00:00Z'),
      )

      const visits = await listVisitsByCompanyInPeriod(COMPANY_ID, FROM, TO)

      expect(visits).toHaveLength(1)
      expect(visits[0]._id).toEqual(ownVisit._id)
      expect(visits[0].assistedPerson).toEqual({ name: 'Ana Ejemplo' })
      expect(JSON.stringify(visits)).not.toContain('Otra Persona')
      expect(JSON.stringify(visits)).not.toContain('Otro Cuidador')
    })

    it('desempata visitas con el mismo inicio por _id', async () => {
      const fixtures = await createFixtures()
      const first = await createScheduledVisit(
        fixtures,
        new Date('2026-12-07T08:00:00Z'),
        new Date('2026-12-07T10:00:00Z'),
      )
      const second = await createScheduledVisit(
        fixtures,
        new Date('2026-12-07T08:00:00Z'),
        new Date('2026-12-07T10:00:00Z'),
      )

      const visits = await listVisitsByCompanyInPeriod(COMPANY_ID, FROM, TO)

      expect(visits.map((visit) => String(visit._id))).toEqual(
        [first._id, second._id].map(String).sort(),
      )
    })

    it('devuelve solo los campos del servicio y los nombres de las referencias', async () => {
      const fixtures = await createFixtures()
      await createScheduledVisit(
        fixtures,
        new Date('2026-12-07T08:00:00Z'),
        new Date('2026-12-07T10:00:00Z'),
      )

      const visits = await listVisitsByCompanyInPeriod(COMPANY_ID, FROM, TO)

      expect(Object.keys(visits[0]).sort()).toEqual([
        '_id',
        'assistedPerson',
        'caregiver',
        'companyId',
        'endAt',
        'startAt',
        'status',
      ])
      expect(visits[0].assistedPerson).toEqual({ name: 'Ana Ejemplo' })
      expect(visits[0].caregiver).toEqual({ _id: fixtures.caregiver._id, name: 'Luis Ejemplo' })
      expect(JSON.stringify(visits)).not.toContain('passwordHash')
      expect(JSON.stringify(visits)).not.toContain('@cuidalia.example')
    })

    it('devuelve una lista vacía cuando ninguna visita solapa el periodo', async () => {
      await expect(
        listVisitsByCompanyInPeriod(COMPANY_ID, FROM, TO),
      ).resolves.toEqual([])
    })

    it('no expone el nombre de un cuidador de otra empresa', async () => {
      const fixtures = await createFixtures()
      const otherCaregiver = await User.create(
        userData({
          name: 'Cuidador Intruso',
          email: 'intruso@cuidalia.example',
          companyId: OTHER_COMPANY_ID,
          role: 'cuidador',
        }),
      )
      await Visit.create({
        companyId: COMPANY_ID,
        assistedPersonId: fixtures.person._id,
        caregiverId: otherCaregiver._id,
        startAt: new Date('2026-12-07T08:00:00Z'),
        endAt: new Date('2026-12-07T10:00:00Z'),
      })

      const visits = await listVisitsByCompanyInPeriod(COMPANY_ID, FROM, TO)

      expect(visits).toHaveLength(1)
      expect(visits[0].caregiver).toBeNull()
      expect(visits[0].assistedPerson).toEqual({ name: 'Ana Ejemplo' })
      expect(JSON.stringify(visits)).not.toContain('Cuidador Intruso')
    })

    it('no expone el nombre de una persona atendida de otra empresa', async () => {
      const fixtures = await createFixtures()
      const otherPerson = await AssistedPerson.create(
        assistedPersonData({ name: 'Persona Intrusa', companyId: OTHER_COMPANY_ID }),
      )
      await Visit.create({
        companyId: COMPANY_ID,
        assistedPersonId: otherPerson._id,
        caregiverId: fixtures.caregiver._id,
        startAt: new Date('2026-12-07T08:00:00Z'),
        endAt: new Date('2026-12-07T10:00:00Z'),
      })

      const visits = await listVisitsByCompanyInPeriod(COMPANY_ID, FROM, TO)

      expect(visits).toHaveLength(1)
      expect(visits[0].assistedPerson).toBeNull()
      expect(visits[0].caregiver).toEqual({ _id: fixtures.caregiver._id, name: 'Luis Ejemplo' })
      expect(JSON.stringify(visits)).not.toContain('Persona Intrusa')
    })

    it('propaga el fallo de conexión sin devolver una lista vacía', async () => {
      const database = mongoose.connection.name
      const base = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(
        /\/+$/,
        '',
      )

      await disconnectDB()
      try {
        await expect(
          listVisitsByCompanyInPeriod(COMPANY_ID, FROM, TO),
        ).rejects.toBeInstanceOf(mongoose.mongo.MongoNotConnectedError)
      } finally {
        await connectDB(`${base}/${database}`)
      }
    }, 20000)
  })
})
