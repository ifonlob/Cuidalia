import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import CaregiverAbsence from '../src/models/CaregiverAbsence.js'
import User from '../src/models/User.js'
import { absenceData } from './helpers/persistence-fixtures.js'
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
})
