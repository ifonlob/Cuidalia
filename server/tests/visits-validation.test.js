import express from 'express'
import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'

import { validateVisitsPeriod } from '../src/middlewares/validateVisitsPeriod.js'
import { parseVisitsPeriod } from '../src/validation/visits.js'

const DECEMBER_WEEK = {
  from: '2026-12-06T23:00:00Z',
  to: '2026-12-13T23:00:00Z',
}

function createPeriodApp() {
  const app = express()
  const controller = vi.fn((req, res) => {
    return res.json({
      from: req.visitsPeriod.from.toISOString(),
      to: req.visitsPeriod.to.toISOString(),
    })
  })
  app.get('/visits', validateVisitsPeriod, controller)
  return { app, controller }
}

describe('parseVisitsPeriod con periodos válidos', () => {
  it.each([
    ['semana normal de diciembre (168 h)', DECEMBER_WEEK],
    [
      'semana del cambio a horario de verano (167 h)',
      { from: '2026-03-22T23:00:00Z', to: '2026-03-29T22:00:00Z' },
    ],
    [
      'mes de 31 días con cambio de hora (745 h)',
      { from: '2026-09-30T22:00:00Z', to: '2026-10-31T23:00:00Z' },
    ],
    [
      'exactamente 32 días',
      { from: '2026-12-01T00:00:00Z', to: '2027-01-02T00:00:00Z' },
    ],
  ])('acepta %s', (_name, query) => {
    const result = parseVisitsPeriod(query)

    expect(result.success).toBe(true)
    expect(result.data.from).toBeInstanceOf(Date)
    expect(result.data.from.toISOString()).toBe(new Date(query.from).toISOString())
    expect(result.data.to.toISOString()).toBe(new Date(query.to).toISOString())
  })
})

describe('parseVisitsPeriod con periodos inválidos', () => {
  it.each([
    ['falta from', { to: DECEMBER_WEEK.to }, 'from'],
    ['falta to', { from: DECEMBER_WEEK.from }, 'to'],
    ['from repetido', { from: [DECEMBER_WEEK.from, DECEMBER_WEEK.from], to: DECEMBER_WEEK.to }, 'from'],
    ['to repetido', { from: DECEMBER_WEEK.from, to: [DECEMBER_WEEK.to, DECEMBER_WEEK.to] }, 'to'],
    ['from vacío', { from: '', to: DECEMBER_WEEK.to }, 'from'],
    ['from sin Z', { from: '2026-12-06T23:00:00+01:00', to: DECEMBER_WEEK.to }, 'from'],
    ['from con fecha inexistente', { from: '2026-02-30T00:00:00Z', to: DECEMBER_WEEK.to }, 'from'],
    ['to con fecha inexistente', { from: DECEMBER_WEEK.from, to: '2026-02-30T00:00:00Z' }, 'to'],
    ['from solo fecha', { from: '2026-12-06', to: DECEMBER_WEEK.to }, 'from'],
  ])('rechaza cuando %s', (_name, query, field) => {
    const result = parseVisitsPeriod(query)

    expect(result.success).toBe(false)
    expect(result.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field })]),
    )
    expect(result.details.find((detail) => detail.field === field).message.length).toBeGreaterThan(0)
  })

  it('rechaza from igual a to', () => {
    const result = parseVisitsPeriod({ from: DECEMBER_WEEK.from, to: DECEMBER_WEEK.from })

    expect(result.success).toBe(false)
    expect(result.details).toContainEqual(
      { field: 'to', message: 'El fin debe ser posterior al inicio.' },
    )
  })

  it('rechaza from posterior a to', () => {
    const result = parseVisitsPeriod({ from: DECEMBER_WEEK.to, to: DECEMBER_WEEK.from })

    expect(result.success).toBe(false)
    expect(result.details).toContainEqual(
      { field: 'to', message: 'El fin debe ser posterior al inicio.' },
    )
  })

  it('rechaza un periodo de más de 32 días por diferencia de instantes', () => {
    const result = parseVisitsPeriod({
      from: '2026-12-01T00:00:00Z',
      to: '2027-01-02T00:00:01Z',
    })

    expect(result.success).toBe(false)
    expect(result.details).toContainEqual(
      { field: 'to', message: 'El periodo no puede superar los 32 días.' },
    )
  })
})

describe('validateVisitsPeriod', () => {
  it('deja continuar con el periodo convertido a Date', async () => {
    const { app, controller } = createPeriodApp()

    const response = await request(app).get('/visits').query(DECEMBER_WEEK)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      from: new Date(DECEMBER_WEEK.from).toISOString(),
      to: new Date(DECEMBER_WEEK.to).toISOString(),
    })
    expect(controller).toHaveBeenCalledTimes(1)
  })

  it('responde 400 con details sin ejecutar el controlador', async () => {
    const { app, controller } = createPeriodApp()

    const response = await request(app)
      .get('/visits')
      .query({ from: DECEMBER_WEEK.to, to: DECEMBER_WEEK.from })

    expect(response.status).toBe(400)
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Revisa el periodo seleccionado.',
        details: [{ field: 'to', message: 'El fin debe ser posterior al inicio.' }],
      },
    })
    expect(controller).not.toHaveBeenCalled()
  })
})
