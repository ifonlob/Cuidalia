import { randomBytes } from 'node:crypto'
import express from 'express'
import jwt from 'jsonwebtoken'
import { mongo, Types } from 'mongoose'
import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'

import { loadJwtConfig } from '../src/config/jwt.js'
import { errorHandler } from '../src/middlewares/errorHandler.js'
import { createAuthenticate } from '../src/middlewares/authenticate.js'
import { createVisitsRouter } from '../src/routes/visits.js'

const secret = randomBytes(32)
const config = loadJwtConfig({ JWT_SECRET: secret.toString('base64') })
const userId = new Types.ObjectId()
const sessionId = new Types.ObjectId()
const companyId = new Types.ObjectId('507f1f77bcf86cd799439012')
const otherCompanyId = new Types.ObjectId('507f1f77bcf86cd799439099')

const PERIOD = { from: '2026-12-06T23:00:00Z', to: '2026-12-13T23:00:00Z' }

function sampleListedVisits() {
  return [
    {
      _id: new Types.ObjectId('507f1f77bcf86cd799439021'),
      companyId,
      startAt: new Date('2026-12-06T22:00:00Z'),
      endAt: new Date('2026-12-07T00:00:00Z'),
      status: 'scheduled',
      assistedPerson: { name: 'Ana Ejemplo' },
      caregiver: { _id: new Types.ObjectId('507f1f77bcf86cd799439031'), name: 'Luis Ejemplo' },
    },
    {
      _id: new Types.ObjectId('507f1f77bcf86cd799439022'),
      companyId,
      startAt: new Date('2026-12-08T08:00:00Z'),
      endAt: new Date('2026-12-08T10:00:00Z'),
      status: 'scheduled',
      assistedPerson: null,
      caregiver: null,
    },
  ]
}

function createEndpointApp({
  role = 'coordinador',
  listVisitsByCompanyInPeriod = vi.fn(async () => sampleListedVisits()),
} = {}) {
  const app = express()
  const authenticate = createAuthenticate({
    config,
    findSessionById: async () => ({
      userId,
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
    }),
    findUserById: async () => ({
      _id: userId,
      name: 'Usuario de prueba',
      email: 'usuario@cuidalia.example',
      companyId,
      isActive: true,
      role,
    }),
  })
  app.use('/visits', createVisitsRouter({ authenticate, listVisitsByCompanyInPeriod }))
  app.use(errorHandler)

  const token = jwt.sign(
    { sub: userId.toHexString(), sid: sessionId.toHexString() },
    secret,
    { algorithm: 'HS256', issuer: 'cuidalia-api', audience: 'cuidalia-api', expiresIn: 60 },
  )
  return { app, token, listVisitsByCompanyInPeriod }
}

describe('GET /visits', () => {
  it('responde 200 con el DTO acordado y consulta solo la empresa autenticada', async () => {
    const { app, token, listVisitsByCompanyInPeriod } = createEndpointApp()

    const response = await request(app)
      .get('/visits')
      .query({ ...PERIOD, companyId: otherCompanyId.toHexString() })
      .set('Authorization', `Bearer ${token}`)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      visits: [
        {
          id: '507f1f77bcf86cd799439021',
          startAt: '2026-12-06T22:00:00.000Z',
          endAt: '2026-12-07T00:00:00.000Z',
          assistedPerson: { name: 'Ana Ejemplo' },
          caregiver: { id: '507f1f77bcf86cd799439031', name: 'Luis Ejemplo' },
          status: 'scheduled',
        },
        {
          id: '507f1f77bcf86cd799439022',
          startAt: '2026-12-08T08:00:00.000Z',
          endAt: '2026-12-08T10:00:00.000Z',
          assistedPerson: null,
          caregiver: null,
          status: 'scheduled',
        },
      ],
    })
    expect(listVisitsByCompanyInPeriod).toHaveBeenCalledTimes(1)
    const [calledCompanyId, calledFrom, calledTo] = listVisitsByCompanyInPeriod.mock.calls[0]
    expect(calledCompanyId).toBe(companyId.toHexString())
    expect(calledFrom).toBeInstanceOf(Date)
    expect(calledFrom.toISOString()).toBe(new Date(PERIOD.from).toISOString())
    expect(calledTo.toISOString()).toBe(new Date(PERIOD.to).toISOString())
  })

  it('responde 200 con lista vacía cuando no hay visitas', async () => {
    const { app, token } = createEndpointApp({
      listVisitsByCompanyInPeriod: vi.fn(async () => []),
    })

    const response = await request(app)
      .get('/visits')
      .query(PERIOD)
      .set('Authorization', `Bearer ${token}`)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ visits: [] })
  })

  it('responde 401 sin token y no consulta visitas', async () => {
    const { app, listVisitsByCompanyInPeriod } = createEndpointApp()

    const response = await request(app).get('/visits').query(PERIOD)

    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('ACCESS_TOKEN_MISSING')
    expect(listVisitsByCompanyInPeriod).not.toHaveBeenCalled()
  })

  it('responde 401 sin token aunque el periodo sea inválido', async () => {
    const { app, listVisitsByCompanyInPeriod } = createEndpointApp()

    const response = await request(app)
      .get('/visits')
      .query({ from: PERIOD.to, to: PERIOD.from })

    expect(response.status).toBe(401)
    expect(listVisitsByCompanyInPeriod).not.toHaveBeenCalled()
  })

  it('responde 403 a un cuidador aunque el periodo sea inválido', async () => {
    const { app, token, listVisitsByCompanyInPeriod } = createEndpointApp({ role: 'cuidador' })

    const response = await request(app)
      .get('/visits')
      .query({ from: PERIOD.to, to: PERIOD.from })
      .set('Authorization', `Bearer ${token}`)

    expect(response.status).toBe(403)
    expect(response.body.error.code).toBe('INSUFFICIENT_ROLE')
    expect(listVisitsByCompanyInPeriod).not.toHaveBeenCalled()
  })

  it('responde 400 con details a coordinación con periodo inválido', async () => {
    const { app, token, listVisitsByCompanyInPeriod } = createEndpointApp()

    const response = await request(app)
      .get('/visits')
      .query({ from: PERIOD.to, to: PERIOD.from })
      .set('Authorization', `Bearer ${token}`)

    expect(response.status).toBe(400)
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Revisa el periodo seleccionado.',
        details: [{ field: 'to', message: 'El fin debe ser posterior al inicio.' }],
      },
    })
    expect(listVisitsByCompanyInPeriod).not.toHaveBeenCalled()
  })

  it('responde 503 sin filtrar el detalle interno cuando Mongo no está disponible', async () => {
    const { app, token } = createEndpointApp({
      listVisitsByCompanyInPeriod: vi.fn(async () => {
        throw new mongo.MongoNetworkError('detalle interno de conexión')
      }),
    })

    const response = await request(app)
      .get('/visits')
      .query(PERIOD)
      .set('Authorization', `Bearer ${token}`)

    expect(response.status).toBe(503)
    expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE')
    expect(JSON.stringify(response.body)).not.toContain('detalle interno')
  })

  it('responde 503 sin filtrar el detalle interno cuando Mongo no puede seleccionar servidor por un fallo de red', async () => {
    const { app, token } = createEndpointApp({
      listVisitsByCompanyInPeriod: vi.fn(async () => {
        throw new mongo.MongoServerSelectionError('detalle interno de selección', {
          error: new mongo.MongoNetworkError('detalle interno de conexión'),
        })
      }),
    })

    const response = await request(app)
      .get('/visits')
      .query(PERIOD)
      .set('Authorization', `Bearer ${token}`)

    expect(response.status).toBe(503)
    expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE')
    expect(JSON.stringify(response.body)).not.toContain('detalle interno')
  })

  it('responde 500 sin filtrar detalles ante un fallo inesperado', async () => {
    const { app, token } = createEndpointApp({
      listVisitsByCompanyInPeriod: vi.fn(async () => {
        throw new Error('detalle interno inesperado')
      }),
    })

    const response = await request(app)
      .get('/visits')
      .query(PERIOD)
      .set('Authorization', `Bearer ${token}`)

    expect(response.status).toBe(500)
    expect(response.body.error.code).toBe('INTERNAL_ERROR')
    expect(JSON.stringify(response.body)).not.toContain('detalle interno')
  })
})
