import { describe, expect, it } from 'vitest'

import { groupShiftsByPeriod } from './groupShiftsByPeriod.js'
import { mapVisitsToShifts, UNAVAILABLE_CAREGIVER_ID } from './mapVisitsToShifts.js'
import { getWeekPeriod } from './weekPeriod.js'

function visit(overrides = {}) {
  return {
    id: 'visit-1',
    startAt: '2026-12-07T07:00:00.000Z',
    endAt: '2026-12-07T09:00:00.000Z',
    assistedPerson: { name: 'María Ejemplo' },
    caregiver: { id: 'caregiver-1', name: 'Ana Ejemplo' },
    status: 'scheduled',
    ...overrides,
  }
}

describe('mapVisitsToShifts', () => {
  it('mapea el DTO a turnos planos con la etiqueta del estado conocido', () => {
    expect(mapVisitsToShifts([visit()])).toEqual([
      {
        id: 'visit-1',
        caregiverId: 'caregiver-1',
        caregiverName: 'Ana Ejemplo',
        personName: 'María Ejemplo',
        startAt: '2026-12-07T07:00:00.000Z',
        endAt: '2026-12-07T09:00:00.000Z',
        statusLabel: 'Programado',
      },
    ])
  })

  it('representa las referencias nulas sin atribuirles una identidad real', () => {
    const [shift] = mapVisitsToShifts([visit({ caregiver: null, assistedPerson: null })])

    expect(shift.caregiverId).toBe(UNAVAILABLE_CAREGIVER_ID)
    expect(shift.caregiverName).toBe('Cuidador no disponible')
    expect(shift.personName).toBe('Persona atendida no disponible')
  })

  it('rechaza un cuidador presente sin identificador en lugar de agruparlo por nombre', () => {
    expect(() => mapVisitsToShifts([visit({ caregiver: { name: 'Ana Ejemplo' } })])).toThrow(TypeError)
  })

  it('usa una etiqueta neutra para estados desconocidos', () => {
    const [shift] = mapVisitsToShifts([visit({ status: 'cancelled' })])

    expect(shift.statusLabel).toBe('Estado no disponible')
  })

  it('mantiene filas independientes para dos cuidadores con el mismo nombre', () => {
    const period = getWeekPeriod(new Date('2026-12-09T10:00:00.000Z'))
    const visits = [
      visit({ id: 'visit-1', caregiver: { id: 'caregiver-1', name: 'Ana Ejemplo' } }),
      visit({ id: 'visit-2', caregiver: { id: 'caregiver-2', name: 'Ana Ejemplo' } }),
    ]

    const rows = groupShiftsByPeriod(mapVisitsToShifts(visits), period)

    expect(rows.map((row) => row.id)).toEqual(['caregiver-1', 'caregiver-2'])
    expect(rows.map((row) => row.caregiverName)).toEqual(['Ana Ejemplo', 'Ana Ejemplo'])
  })

  it('no muta las visitas recibidas', () => {
    const input = [visit({ caregiver: null })]
    const snapshot = structuredClone(input)

    mapVisitsToShifts(input)

    expect(input).toEqual(snapshot)
  })
})
