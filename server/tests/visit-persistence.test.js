import { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import AssistedPerson from '../src/models/AssistedPerson.js'
import Visit from '../src/models/Visit.js'
import {
  assistedPersonData,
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
    await clearCollections(Visit, AssistedPerson)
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
})
