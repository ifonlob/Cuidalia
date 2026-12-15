import mongoose, { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { connectDB, disconnectDB } from '../src/config/db.js'
import AssistedPerson from '../src/models/AssistedPerson.js'
import AuthSession from '../src/models/AuthSession.js'
import User from '../src/models/User.js'
import Visit from '../src/models/Visit.js'
import { DEMO_COMPANY_ID, seedQuadrants } from '../src/seeds/quadrants.js'
import { SECOND_COMPANY_ID } from '../src/seeds/quadrants.js'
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

const DATABASE_NAME = 'rf02_qa_data'
const P01 = { from: new Date('2026-12-06T23:00:00Z'), to: new Date('2026-12-13T23:00:00Z') }

beforeAll(async () => {
  await connectTestDatabase(DATABASE_NAME)
  await Promise.all([
    User.syncIndexes(),
    AuthSession.syncIndexes(),
    AssistedPerson.syncIndexes(),
    Visit.syncIndexes(),
  ])
})

beforeEach(async () => {
  await clearCollections(AuthSession, Visit, AssistedPerson, User)
})

afterAll(disconnectTestDatabase)

async function createOwnPersonAndCaregiver() {
  const person = await AssistedPerson.create(assistedPersonData())
  const caregiver = await User.create(userData())
  return { person, caregiver }
}

function visitInput(person, caregiver, overrides = {}) {
  return {
    companyId: COMPANY_ID,
    assistedPersonId: person._id,
    caregiverId: caregiver._id,
    startAt: new Date('2026-12-07T08:00:00Z'),
    endAt: new Date('2026-12-07T10:00:00Z'),
    ...overrides,
  }
}

describe('Bloque F · Datos, persistencia y entorno', () => {
  it('QA-RF02-45 ejecutar el seed dos veces no duplica ni sobrescribe datos', async () => {
    const first = await seedQuadrants()
    expect(first).toEqual({
      demoUsers: { created: 4, existing: 0 },
      secondCompanyUsers: { created: 2, existing: 0 },
      assistedPersons: { created: 3, existing: 0 },
      visits: { created: 6, existing: 0 },
    })

    const [usersBefore, personsBefore, visitsBefore] = await Promise.all([
      User.find({}).sort({ _id: 1 }).lean(),
      AssistedPerson.find({}).sort({ _id: 1 }).lean(),
      Visit.find({}).sort({ _id: 1 }).lean(),
    ])

    const second = await seedQuadrants()

    expect(second).toEqual({
      demoUsers: { created: 0, existing: 4 },
      secondCompanyUsers: { created: 0, existing: 2 },
      assistedPersons: { created: 0, existing: 3 },
      visits: { created: 0, existing: 6 },
    })
    const [usersAfter, personsAfter, visitsAfter] = await Promise.all([
      User.find({}).sort({ _id: 1 }).lean(),
      AssistedPerson.find({}).sort({ _id: 1 }).lean(),
      Visit.find({}).sort({ _id: 1 }).lean(),
    ])
    expect(usersAfter).toEqual(usersBefore)
    expect(personsAfter).toEqual(personsBefore)
    expect(visitsAfter).toEqual(visitsBefore)
  }, 30000)

  it('QA-RF02-46 usa una base aislada con prefijo cuidalia_test_136_', async () => {
    expect(mongoose.connection.name).toBe(`cuidalia_test_136_${DATABASE_NAME}`)
    expect(mongoose.connection.name.startsWith('cuidalia_test_136_')).toBe(true)
    expect(mongoose.connection.name).not.toBe('cuidalia')
    expect(mongoose.connection.name).not.toBe('test')
  })

  it('QA-RF02-47 crea las fixtures F-01 a F-04 solo en pruebas sin modificar createVisit ni el modelo', async () => {
    const { person, caregiver } = await createOwnPersonAndCaregiver()
    const otherPerson = await AssistedPerson.create(
      assistedPersonData({ name: 'Persona Ajena Fixture', companyId: OTHER_COMPANY_ID }),
    )
    const otherCaregiver = await User.create(
      userData({
        name: 'Cuidador Ajeno Fixture',
        email: 'ajeno-fixture@cuidalia.example',
        role: 'cuidador',
        companyId: OTHER_COMPANY_ID,
      }),
    )

    const f01a = await Visit.create(visitData({
      companyId: COMPANY_ID,
      assistedPersonId: person._id,
      caregiverId: caregiver._id,
      startAt: new Date('2026-12-08T09:00:00Z'),
      endAt: new Date('2026-12-08T10:00:00Z'),
    }))
    const f01b = await Visit.create(visitData({
      companyId: COMPANY_ID,
      assistedPersonId: person._id,
      caregiverId: caregiver._id,
      startAt: new Date('2026-12-08T09:00:00Z'),
      endAt: new Date('2026-12-08T11:00:00Z'),
    }))
    expect(String(f01a._id)).not.toBe(String(f01b._id))
    expect(f01a.startAt).toEqual(f01b.startAt)

    await expect(
      createVisit({
        companyId: COMPANY_ID,
        assistedPersonId: person._id,
        caregiverId: otherCaregiver._id,
        startAt: new Date('2026-12-08T12:00:00Z'),
        endAt: new Date('2026-12-08T13:00:00Z'),
      }),
    ).rejects.toMatchObject({ code: 'REFERENCE_COMPANY_MISMATCH' })

    const f02 = await Visit.create(visitData({
      companyId: COMPANY_ID,
      assistedPersonId: otherPerson._id,
      caregiverId: caregiver._id,
      startAt: new Date('2026-12-08T12:00:00Z'),
      endAt: new Date('2026-12-08T13:00:00Z'),
    }))
    expect(f02.assistedPersonId).toEqual(otherPerson._id)

    const missingId = new Types.ObjectId()
    const f03 = await Visit.create(visitData({
      companyId: COMPANY_ID,
      assistedPersonId: missingId,
      caregiverId: caregiver._id,
      startAt: new Date('2026-12-08T14:00:00Z'),
      endAt: new Date('2026-12-08T15:00:00Z'),
    }))
    expect(await AssistedPerson.exists({ _id: f03.assistedPersonId })).toBeNull()

    const f04 = await Visit.create(visitData({
      companyId: COMPANY_ID,
      assistedPersonId: person._id,
      caregiverId: caregiver._id,
      startAt: new Date('2026-12-13T21:00:00Z'),
      endAt: new Date('2026-12-14T02:00:00Z'),
    }))
    expect(f04.startAt < P01.to && f04.endAt > P01.from).toBe(true)
  })

  it('QA-RF02-48 el modelo rechaza intervalos incoherentes, estado no admitido y obligatorio ausente sin documento parcial', async () => {
    const cases = [
      [
        'endAt igual a startAt',
        visitData({
          startAt: new Date('2026-12-07T08:00:00Z'),
          endAt: new Date('2026-12-07T08:00:00Z'),
        }),
      ],
      [
        'endAt anterior a startAt',
        visitData({
          startAt: new Date('2026-12-07T08:00:00Z'),
          endAt: new Date('2026-12-07T07:00:00Z'),
        }),
      ],
      ['status distinto de scheduled', visitData({ status: 'affected' })],
      ['companyId ausente', visitData({ companyId: undefined })],
      ['startAt ausente', visitData({ startAt: undefined })],
    ]

    for (const [, data] of cases) {
      await expect(Visit.create(data)).rejects.toThrow()
      expect(await Visit.countDocuments({})).toBe(0)
    }
  })

  it('QA-RF02-49 createVisit rechaza referencias inexistentes, ajenas o con rol coordinador sin visita parcial', async () => {
    const { person, caregiver } = await createOwnPersonAndCaregiver()
    const foreignPerson = await AssistedPerson.create(
      assistedPersonData({ name: 'Persona Otra Empresa', companyId: SECOND_COMPANY_ID }),
    )
    const foreignCaregiver = await User.create(
      userData({
        name: 'Cuidador Otra Empresa',
        email: 'cuidador-otra@cuidalia.example',
        role: 'cuidador',
        companyId: SECOND_COMPANY_ID,
      }),
    )
    const coordinator = await User.create(
      userData({
        name: 'Coordinación No Cuidadora',
        email: 'coordinacion-rol@cuidalia.example',
        role: 'coordinador',
      }),
    )

    const cases = [
      [
        'persona inexistente',
        { assistedPersonId: new Types.ObjectId(), caregiverId: caregiver._id },
        'REFERENCE_NOT_FOUND',
      ],
      [
        'cuidador inexistente',
        { assistedPersonId: person._id, caregiverId: new Types.ObjectId() },
        'REFERENCE_NOT_FOUND',
      ],
      [
        'persona de otra empresa',
        { assistedPersonId: foreignPerson._id, caregiverId: caregiver._id },
        'REFERENCE_COMPANY_MISMATCH',
      ],
      [
        'cuidador de otra empresa',
        { assistedPersonId: person._id, caregiverId: foreignCaregiver._id },
        'REFERENCE_COMPANY_MISMATCH',
      ],
      [
        'cuidador con rol coordinador',
        { assistedPersonId: person._id, caregiverId: coordinator._id },
        'INVALID_CAREGIVER_ROLE',
      ],
    ]

    for (const [, references, code] of cases) {
      await expect(
        createVisit({
          companyId: COMPANY_ID,
          ...references,
          startAt: new Date('2026-12-07T08:00:00Z'),
          endAt: new Date('2026-12-07T10:00:00Z'),
        }),
      ).rejects.toMatchObject({ code })
      expect(await Visit.countDocuments({})).toBe(0)
    }
  })

  it('QA-RF02-50 el plan de la consulta de visitas usa el índice { companyId: 1, startAt: 1 }', async () => {
    await seedQuadrants()

    const explanation = await Visit.find({
      companyId: DEMO_COMPANY_ID,
      startAt: { $lt: P01.to },
      endAt: { $gt: P01.from },
    })
      .sort({ startAt: 1, _id: 1 })
      .explain('queryPlanner')

    expect(JSON.stringify(explanation.queryPlanner.winningPlan)).toContain('companyId_1_startAt_1')
  }, 30000)

  it('QA-RF02-51 propaga el error de conexión en lugar de devolver una lista vacía', async () => {
    const { person, caregiver } = await createOwnPersonAndCaregiver()
    await createVisit(visitInput(person, caregiver))

    const database = mongoose.connection.name
    const base = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(/\/+$/, '')

    await disconnectDB()
    try {
      await expect(
        listVisitsByCompanyInPeriod(DEMO_COMPANY_ID, P01.from, P01.to),
      ).rejects.toBeInstanceOf(mongoose.mongo.MongoNotConnectedError)
    } finally {
      await connectDB(`${base}/${database}`)
    }
  }, 20000)
})
