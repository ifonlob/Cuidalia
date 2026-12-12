import { describe, expect, it } from 'vitest'

import { groupShiftsByPeriod } from './groupShiftsByPeriod.js'
import { getWeekPeriod } from './weekPeriod.js'

const period = getWeekPeriod(new Date('2026-12-09T10:00:00.000Z')) // semana del 7–13 dic 2026

function shift(overrides = {}) {
  return {
    id: 'shift-1',
    caregiverId: 'caregiver-1',
    caregiverName: 'Ana Ejemplo',
    personName: 'María Ejemplo',
    startAt: '2026-12-07T07:00:00.000Z',
    endAt: '2026-12-07T09:00:00.000Z',
    statusLabel: 'Programado',
    ...overrides,
  }
}

function rowFor(rows, caregiverId) {
  return rows.find((row) => row.id === caregiverId)
}

describe('groupShiftsByPeriod', () => {
  it('recorta al inicio del periodo un turno que empezó antes', () => {
    const crossing = shift({
      id: 'shift-cross-week',
      caregiverId: 'caregiver-2',
      caregiverName: 'Eva Ejemplo',
      startAt: '2026-12-06T22:00:00.000Z',
      endAt: '2026-12-07T00:00:00.000Z',
    })

    const [row] = groupShiftsByPeriod([crossing], period)

    expect(row.shiftsByDay['2026-12-07']).toEqual([
      {
        id: 'shift-cross-week',
        personName: 'María Ejemplo',
        startAt: '2026-12-06T23:00:00.000Z',
        endAt: '2026-12-07T00:00:00.000Z',
        statusLabel: 'Programado',
      },
    ])
    expect(Object.keys(row.shiftsByDay)).toEqual(['2026-12-07'])
  })

  it('representa un turno que cruza medianoche en ambos días con su tramo', () => {
    const crossing = shift({
      id: 'shift-cross-midnight',
      startAt: '2026-12-11T22:00:00.000Z',
      endAt: '2026-12-12T00:00:00.000Z',
    })

    const [row] = groupShiftsByPeriod([crossing], period)

    expect(row.shiftsByDay['2026-12-11']).toEqual([
      expect.objectContaining({
        id: 'shift-cross-midnight',
        startAt: '2026-12-11T22:00:00.000Z',
        endAt: '2026-12-11T23:00:00.000Z',
      }),
    ])
    expect(row.shiftsByDay['2026-12-12']).toEqual([
      expect.objectContaining({
        id: 'shift-cross-midnight',
        startAt: '2026-12-11T23:00:00.000Z',
        endAt: '2026-12-12T00:00:00.000Z',
      }),
    ])
  })

  it('no muestra el día siguiente un turno que termina exactamente a las 00:00', () => {
    const endsAtMidnight = shift({
      startAt: '2026-12-09T17:00:00.000Z',
      endAt: '2026-12-09T23:00:00.000Z',
    })

    const [row] = groupShiftsByPeriod([endsAtMidnight], period)

    expect(Object.keys(row.shiftsByDay)).toEqual(['2026-12-09'])
  })

  it('segmenta un turno que atraviesa más de dos días', () => {
    const long = shift({
      startAt: '2026-12-07T12:00:00.000Z',
      endAt: '2026-12-10T12:00:00.000Z',
    })

    const [row] = groupShiftsByPeriod([long], period)

    expect(Object.keys(row.shiftsByDay)).toEqual([
      '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10',
    ])
    expect(row.shiftsByDay['2026-12-08']).toEqual([
      expect.objectContaining({
        startAt: '2026-12-07T23:00:00.000Z',
        endAt: '2026-12-08T23:00:00.000Z',
      }),
    ])
    expect(row.shiftsByDay['2026-12-10']).toEqual([
      expect.objectContaining({
        startAt: '2026-12-09T23:00:00.000Z',
        endAt: '2026-12-10T12:00:00.000Z',
      }),
    ])
  })

  it('excluye turnos que solo tocan los límites exclusivos del periodo', () => {
    const touching = [
      shift({ id: 'ends-at-from', startAt: '2026-12-06T20:00:00.000Z', endAt: '2026-12-06T23:00:00.000Z' }),
      shift({ id: 'starts-at-to', startAt: '2026-12-13T23:00:00.000Z', endAt: '2026-12-14T01:00:00.000Z' }),
    ]

    const [row] = groupShiftsByPeriod(touching, period)

    expect(row.shiftsByDay).toEqual({})
  })

  it('segmenta correctamente durante el cambio a horario de verano', () => {
    const dstPeriod = getWeekPeriod(new Date('2026-03-25T12:00:00.000Z'))
    const dstShift = shift({
      startAt: '2026-03-28T22:00:00.000Z',
      endAt: '2026-03-29T03:00:00.000Z',
    })

    const [row] = groupShiftsByPeriod([dstShift], dstPeriod)

    expect(row.shiftsByDay['2026-03-28']).toEqual([
      expect.objectContaining({ startAt: '2026-03-28T22:00:00.000Z', endAt: '2026-03-28T23:00:00.000Z' }),
    ])
    expect(row.shiftsByDay['2026-03-29']).toEqual([
      expect.objectContaining({ startAt: '2026-03-28T23:00:00.000Z', endAt: '2026-03-29T03:00:00.000Z' }),
    ])
  })

  it('ordena los segmentos de una celda por su inicio', () => {
    const late = shift({ id: 'late', startAt: '2026-12-07T11:00:00.000Z', endAt: '2026-12-07T12:00:00.000Z' })
    const early = shift({ id: 'early', startAt: '2026-12-07T07:00:00.000Z', endAt: '2026-12-07T09:00:00.000Z' })

    const [row] = groupShiftsByPeriod([late, early], period)

    expect(row.shiftsByDay['2026-12-07'].map((segment) => segment.id)).toEqual(['early', 'late'])
  })

  it('conserva las filas de cuidadores sin turnos en el periodo', () => {
    const outside = shift({
      caregiverId: 'caregiver-2',
      caregiverName: 'Eva Ejemplo',
      startAt: '2026-11-20T07:00:00.000Z',
      endAt: '2026-11-20T09:00:00.000Z',
    })

    const rows = groupShiftsByPeriod([shift(), outside], period)

    expect(rows.map((row) => row.id)).toEqual(['caregiver-1', 'caregiver-2'])
    expect(rowFor(rows, 'caregiver-2').shiftsByDay).toEqual({})
  })

  it('no muta los turnos ni el periodo recibidos', () => {
    const input = [shift({ startAt: '2026-12-11T22:00:00.000Z', endAt: '2026-12-12T00:00:00.000Z' })]
    const shiftsSnapshot = structuredClone(input)
    const periodSnapshot = structuredClone({ from: period.from.getTime(), to: period.to.getTime(), days: [...period.days] })

    groupShiftsByPeriod(input, period)

    expect(input).toEqual(shiftsSnapshot)
    expect({ from: period.from.getTime(), to: period.to.getTime(), days: period.days }).toEqual(periodSnapshot)
  })
})
