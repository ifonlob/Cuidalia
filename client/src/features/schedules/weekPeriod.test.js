import { describe, expect, it } from 'vitest'

import { getMadridDayPeriod, getWeekPeriod, shiftWeekPeriod } from './weekPeriod.js'

const HOUR_MS = 60 * 60 * 1000

function expectWeek(period, { from, to, firstDay, lastDay }) {
  expect(period.from.toISOString()).toBe(from)
  expect(period.to.toISOString()).toBe(to)
  expect(period.days).toHaveLength(7)
  expect(period.days[0]).toBe(firstDay)
  expect(period.days[6]).toBe(lastDay)
  expect(new Date(`${period.days[0]}T00:00:00Z`).getUTCDay()).toBe(1)
  expect(new Date(`${period.days[6]}T00:00:00Z`).getUTCDay()).toBe(0)
}

describe('getWeekPeriod', () => {
  it('calcula la semana de Madrid que contiene un instante', () => {
    const period = getWeekPeriod(new Date('2026-12-09T10:00:00.000Z'))

    expectWeek(period, {
      from: '2026-12-06T23:00:00.000Z',
      to: '2026-12-13T23:00:00.000Z',
      firstDay: '2026-12-07',
      lastDay: '2026-12-13',
    })
    expect(period.to.getTime() - period.from.getTime()).toBe(168 * HOUR_MS)
  })

  it('usa la hora de Madrid para decidir el día, no la de UTC', () => {
    // 23:30 del domingo 6 en Madrid, aunque en UTC aún sea domingo 6 por la noche.
    const sundayNight = getWeekPeriod(new Date('2026-12-06T22:30:00.000Z'))
    expectWeek(sundayNight, {
      from: '2026-11-29T23:00:00.000Z',
      to: '2026-12-06T23:00:00.000Z',
      firstDay: '2026-11-30',
      lastDay: '2026-12-06',
    })

    // Exactamente las 00:00 de Madrid del lunes: ya es la semana siguiente.
    const mondayStart = getWeekPeriod(new Date('2026-12-13T23:00:00.000Z'))
    expect(mondayStart.days[0]).toBe('2026-12-14')
    expect(mondayStart.days[6]).toBe('2026-12-20')
  })

  it('produce una semana de 167 horas en el cambio a horario de verano', () => {
    const period = getWeekPeriod(new Date('2026-03-25T12:00:00.000Z'))

    expectWeek(period, {
      from: '2026-03-22T23:00:00.000Z',
      to: '2026-03-29T22:00:00.000Z',
      firstDay: '2026-03-23',
      lastDay: '2026-03-29',
    })
    expect(period.to.getTime() - period.from.getTime()).toBe(167 * HOUR_MS)
  })

  it('produce una semana de 169 horas en el cambio a horario de invierno', () => {
    const period = getWeekPeriod(new Date('2026-10-21T12:00:00.000Z'))

    expectWeek(period, {
      from: '2026-10-18T22:00:00.000Z',
      to: '2026-10-25T23:00:00.000Z',
      firstDay: '2026-10-19',
      lastDay: '2026-10-25',
    })
    expect(period.to.getTime() - period.from.getTime()).toBe(169 * HOUR_MS)
  })

  it('incluye el 29 de febrero en un año bisiesto', () => {
    const period = getWeekPeriod(new Date('2024-02-28T12:00:00.000Z'))

    expect(period.days).toEqual([
      '2024-02-26', '2024-02-27', '2024-02-28', '2024-02-29',
      '2024-03-01', '2024-03-02', '2024-03-03',
    ])
    expect(period.from.toISOString()).toBe('2024-02-25T23:00:00.000Z')
    expect(period.to.toISOString()).toBe('2024-03-03T23:00:00.000Z')
  })

  it('cruza el cambio de año dentro de la misma semana', () => {
    const period = getWeekPeriod(new Date('2026-12-31T12:00:00.000Z'))

    expectWeek(period, {
      from: '2026-12-27T23:00:00.000Z',
      to: '2027-01-03T23:00:00.000Z',
      firstDay: '2026-12-28',
      lastDay: '2027-01-03',
    })
  })

  it.each([
    ['una cadena', '2026-12-09T10:00:00.000Z'],
    ['null', null],
    ['undefined', undefined],
    ['un Date inválido', new Date('invalid')],
  ])('rechaza %s con TypeError', (_name, value) => {
    expect(() => getWeekPeriod(value)).toThrow(TypeError)
  })

  it('no muta el Date recibido', () => {
    const input = new Date('2026-12-09T10:00:00.000Z')
    const before = input.getTime()

    getWeekPeriod(input)

    expect(input.getTime()).toBe(before)
  })
})

describe('getMadridDayPeriod', () => {
  it('devuelve los límites UTC de un día normal de Madrid', () => {
    const day = getMadridDayPeriod('2026-12-07')

    expect(day.from.toISOString()).toBe('2026-12-06T23:00:00.000Z')
    expect(day.to.toISOString()).toBe('2026-12-07T23:00:00.000Z')
    expect(day.to.getTime() - day.from.getTime()).toBe(24 * HOUR_MS)
  })

  it('produce un día de 23 horas el del cambio a horario de verano', () => {
    const day = getMadridDayPeriod('2026-03-29')

    expect(day.from.toISOString()).toBe('2026-03-28T23:00:00.000Z')
    expect(day.to.toISOString()).toBe('2026-03-29T22:00:00.000Z')
    expect(day.to.getTime() - day.from.getTime()).toBe(23 * HOUR_MS)
  })

  it('produce un día de 25 horas el del cambio a horario de invierno', () => {
    const day = getMadridDayPeriod('2026-10-25')

    expect(day.from.toISOString()).toBe('2026-10-24T22:00:00.000Z')
    expect(day.to.toISOString()).toBe('2026-10-25T23:00:00.000Z')
    expect(day.to.getTime() - day.from.getTime()).toBe(25 * HOUR_MS)
  })

  it.each([
    ['una cadena con otro formato', '07/12/2026'],
    ['una fecha imposible', '2026-02-30'],
    ['null', null],
    ['un número', 20261207],
  ])('rechaza %s con TypeError', (_name, value) => {
    expect(() => getMadridDayPeriod(value)).toThrow(TypeError)
  })
})

describe('shiftWeekPeriod', () => {
  const base = getWeekPeriod(new Date('2026-12-09T10:00:00.000Z'))

  it('avanza y retrocede una semana', () => {
    expectWeek(shiftWeekPeriod(base, 1), {
      from: '2026-12-13T23:00:00.000Z',
      to: '2026-12-20T23:00:00.000Z',
      firstDay: '2026-12-14',
      lastDay: '2026-12-20',
    })
    expectWeek(shiftWeekPeriod(base, -1), {
      from: '2026-11-29T23:00:00.000Z',
      to: '2026-12-06T23:00:00.000Z',
      firstDay: '2026-11-30',
      lastDay: '2026-12-06',
    })
  })

  it('volver al origen tras desplazar en ambos sentidos', () => {
    const roundTrip = shiftWeekPeriod(shiftWeekPeriod(base, 2), -2)

    expect(roundTrip.from.getTime()).toBe(base.from.getTime())
    expect(roundTrip.to.getTime()).toBe(base.to.getTime())
    expect(roundTrip.days).toEqual(base.days)
  })

  it('calcula cada límite de forma independiente alrededor del cambio horario', () => {
    const summerWeek = getWeekPeriod(new Date('2026-03-25T12:00:00.000Z'))

    const before = shiftWeekPeriod(summerWeek, -1)
    expect(before.from.toISOString()).toBe('2026-03-15T23:00:00.000Z')
    expect(before.to.toISOString()).toBe('2026-03-22T23:00:00.000Z')
    expect(before.to.getTime() - before.from.getTime()).toBe(168 * HOUR_MS)

    const after = shiftWeekPeriod(summerWeek, 1)
    expect(after.from.toISOString()).toBe('2026-03-29T22:00:00.000Z')
    expect(after.to.toISOString()).toBe('2026-04-05T22:00:00.000Z')
    expect(after.to.getTime() - after.from.getTime()).toBe(168 * HOUR_MS)
  })

  it.each([
    ['un desplazamiento decimal', 1.5],
    ['una cadena', '1'],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
  ])('rechaza %s con TypeError', (_name, weeks) => {
    expect(() => shiftWeekPeriod(base, weeks)).toThrow(TypeError)
  })

  it('rechaza periodos inválidos con TypeError', () => {
    expect(() => shiftWeekPeriod(null, 1)).toThrow(TypeError)
    expect(() => shiftWeekPeriod({ from: base.from }, 1)).toThrow(TypeError)
    expect(() => shiftWeekPeriod({ from: base.from, to: new Date('invalid') }, 1)).toThrow(TypeError)
  })

  it('no muta el periodo recibido y devuelve instancias nuevas', () => {
    const fromBefore = base.from.getTime()
    const toBefore = base.to.getTime()

    const shifted = shiftWeekPeriod(base, 1)

    expect(base.from.getTime()).toBe(fromBefore)
    expect(base.to.getTime()).toBe(toBefore)
    expect(shifted).not.toBe(base)
    expect(shifted.from).not.toBe(base.from)
    expect(shifted.to).not.toBe(base.to)
    expect(shifted.days).not.toBe(base.days)
  })
})
