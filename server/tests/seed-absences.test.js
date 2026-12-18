import { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import AssistedPerson from '../src/models/AssistedPerson.js'
import CaregiverAbsence from '../src/models/CaregiverAbsence.js'
import User from '../src/models/User.js'
import Visit from '../src/models/Visit.js'
import { DEMO_COMPANY_ID } from '../src/seeds/demoUsers.js'
import { seedAbsences } from '../src/seeds/absences.js'
import { SECOND_COMPANY_ID } from '../src/seeds/quadrants.js'
import { listVisitsAffectedByAbsences } from '../src/services/absences.js'
import {
  clearCollections,
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

describe('seed de bajas B1', () => {
  beforeAll(async () => {
    await connectTestDatabase('seed_absences')
    await AssistedPerson.syncIndexes()
    await CaregiverAbsence.syncIndexes()
    await User.syncIndexes()
    await Visit.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(CaregiverAbsence, Visit, AssistedPerson, User)
  })

  it('siembra la matriz B1 en dos empresas y la consulta devuelve solo V1 en la demo', async () => {
    const result = await seedAbsences()

    expect(result.absences).toEqual({ created: 2, existing: 0 })
    expect(result.absenceVisits).toEqual({ created: 4, existing: 0 })
    expect(await CaregiverAbsence.countDocuments({})).toBe(2)
    expect(await CaregiverAbsence.countDocuments({ companyId: DEMO_COMPANY_ID })).toBe(1)
    expect(await CaregiverAbsence.countDocuments({ companyId: SECOND_COMPANY_ID })).toBe(1)

    const ana = await User.findOne({ email: 'ana@cuidalia.example' }).lean()
    const affectedDemo = await listVisitsAffectedByAbsences(DEMO_COMPANY_ID, ana._id)

    expect(affectedDemo.map((visit) => visit.startAt.toISOString())).toEqual([
      '2027-01-14T07:30:00.000Z',
    ])

    const carmen = await User.findOne({ email: 'carmen@cuidalia.example' }).lean()
    const affectedSecond = await listVisitsAffectedByAbsences(
      SECOND_COMPANY_ID,
      carmen._id,
    )

    expect(affectedSecond).toHaveLength(1)
    expect(affectedSecond[0].assistedPerson).toEqual({ name: 'Lucía Ejemplo' })
    expect(affectedSecond[0].caregiver).toEqual({
      _id: expect.any(Types.ObjectId),
      name: 'Carmen Segunda',
    })
  })

  async function matrixIds() {
    const absences = await CaregiverAbsence.find({})
      .select('_id companyId startAt')
      .sort({ companyId: 1, startAt: 1 })
      .lean()
    const januaryVisits = await Visit.find({
      startAt: { $gte: new Date('2027-01-14T00:00:00.000Z') },
    })
      .select('_id companyId startAt')
      .sort({ companyId: 1, startAt: 1 })
      .lean()
    return {
      absences: absences.map((absence) => String(absence._id)),
      visits: januaryVisits.map((visit) => String(visit._id)),
    }
  }

  it('es repetible: la segunda ejecución conserva los mismos IDs sin duplicar', async () => {
    await seedAbsences()
    const firstIds = await matrixIds()
    const countsAfterFirst = {
      users: await User.countDocuments({}),
      persons: await AssistedPerson.countDocuments({}),
      absences: await CaregiverAbsence.countDocuments({}),
      visits: await Visit.countDocuments({}),
    }

    const second = await seedAbsences()

    expect(second.absences).toEqual({ created: 0, existing: 2 })
    expect(second.absenceVisits).toEqual({ created: 0, existing: 4 })
    expect(second.quadrants.demoUsers).toEqual({ created: 0, existing: 4 })
    expect(second.quadrants.secondCompanyUsers).toEqual({ created: 0, existing: 2 })
    expect(second.quadrants.visits).toEqual({ created: 0, existing: 6 })
    expect(await matrixIds()).toEqual(firstIds)
    expect({
      users: await User.countDocuments({}),
      persons: await AssistedPerson.countDocuments({}),
      absences: await CaregiverAbsence.countDocuments({}),
      visits: await Visit.countDocuments({}),
    }).toEqual(countsAfterFirst)
    expect(countsAfterFirst).toEqual({
      users: 6,
      persons: 3,
      absences: 2,
      visits: 10,
    })
  })
})
