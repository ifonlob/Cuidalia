import { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import AssistedPerson from '../src/models/AssistedPerson.js'
import User from '../src/models/User.js'
import Visit from '../src/models/Visit.js'
import { DEMO_COMPANY_ID, seedDemoUsers } from '../src/seeds/demoUsers.js'
import { SECOND_COMPANY_ID, seedQuadrants } from '../src/seeds/quadrants.js'
import { listVisitsByCompanyInPeriod } from '../src/services/visits.js'
import {
  clearCollections,
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

const WEEK_FROM = new Date('2026-12-06T23:00:00Z')
const WEEK_TO = new Date('2026-12-13T23:00:00Z')

describe('seed de cuadrantes', () => {
  beforeAll(async () => {
    await connectTestDatabase('seed_quadrants')
    await User.syncIndexes()
    await AssistedPerson.syncIndexes()
    await Visit.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(Visit, AssistedPerson, User)
  })

  it('crea dos empresas con visitas de límite y solo devuelve las del ámbito pedido', async () => {
    const result = await seedQuadrants()

    expect(result).toEqual({
      demoUsers: { created: 4, existing: 0 },
      secondCompanyUsers: { created: 2, existing: 0 },
      assistedPersons: { created: 3, existing: 0 },
      visits: { created: 6, existing: 0 },
    })
    expect(await User.countDocuments({})).toBe(6)
    expect(await AssistedPerson.countDocuments({})).toBe(3)
    expect(await Visit.countDocuments({})).toBe(6)

    const demoVisits = await listVisitsByCompanyInPeriod(
      DEMO_COMPANY_ID,
      WEEK_FROM,
      WEEK_TO,
    )

    expect(demoVisits.map((visit) => visit.startAt.toISOString())).toEqual([
      '2026-12-06T22:00:00.000Z',
      '2026-12-07T07:00:00.000Z',
      '2026-12-09T15:00:00.000Z',
    ])
    expect(demoVisits.map((visit) => visit.assistedPerson.name)).toEqual([
      'María Ejemplo',
      'Jorge Ejemplo',
      'María Ejemplo',
    ])
    expect(demoVisits.map((visit) => visit.caregiver.name)).toEqual([
      'Ana Demo',
      'Luis Demo',
      'Luis Demo',
    ])

    const secondVisits = await listVisitsByCompanyInPeriod(
      SECOND_COMPANY_ID,
      WEEK_FROM,
      WEEK_TO,
    )

    expect(secondVisits).toHaveLength(1)
    expect(secondVisits[0].assistedPerson).toEqual({ name: 'Lucía Ejemplo' })
    expect(secondVisits[0].caregiver).toEqual({
      _id: expect.any(Types.ObjectId),
      name: 'Carmen Segunda',
    })

    await expect(
      listVisitsByCompanyInPeriod(
        DEMO_COMPANY_ID,
        new Date('2027-01-04T23:00:00Z'),
        new Date('2027-01-11T23:00:00Z'),
      ),
    ).resolves.toEqual([])
  })

  it('reutiliza los usuarios demo ya sembrados sin duplicar la empresa demo', async () => {
    await seedDemoUsers()

    const result = await seedQuadrants()

    expect(result.demoUsers).toEqual({ created: 0, existing: 4 })
    expect(await User.countDocuments({ companyId: DEMO_COMPANY_ID })).toBe(4)
    expect(await User.countDocuments({ companyId: SECOND_COMPANY_ID })).toBe(2)
  })

  it('es repetible sin duplicar personas ni visitas', async () => {
    await seedQuadrants()

    const result = await seedQuadrants()

    expect(result).toEqual({
      demoUsers: { created: 0, existing: 4 },
      secondCompanyUsers: { created: 0, existing: 2 },
      assistedPersons: { created: 0, existing: 3 },
      visits: { created: 0, existing: 6 },
    })
    expect(await AssistedPerson.countDocuments({})).toBe(3)
    expect(await Visit.countDocuments({})).toBe(6)
  })
})
