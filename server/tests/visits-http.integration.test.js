import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { createApp } from '../src/app.js'
import { connectDB, disconnectDB } from '../src/config/db.js'
import AssistedPerson from '../src/models/AssistedPerson.js'
import AuthSession from '../src/models/AuthSession.js'
import User from '../src/models/User.js'
import Visit from '../src/models/Visit.js'
import { createSession } from '../src/services/sessions.js'
import { createUser } from '../src/services/users.js'
import { issueAccessToken } from '../src/utils/issueAccessToken.js'
import { createVisit } from '../src/services/visits.js'
import {
  COMPANY_ID,
  OTHER_COMPANY_ID,
  assistedPersonData,
  sessionData,
  userData,
} from './helpers/persistence-fixtures.js'
import { clearCollections, connectTestDatabase, disconnectTestDatabase } from './helpers/test-database.js'

const origin = 'https://cuidalia.example'
const jwtConfig = { secret: randomBytes(32) }
const WEEK = { from: '2026-12-06T23:00:00Z', to: '2026-12-13T23:00:00Z' }

let app

beforeAll(async () => {
  await connectTestDatabase('visits_http_backend')
  await Promise.all([
    User.syncIndexes(),
    AuthSession.syncIndexes(),
    AssistedPerson.syncIndexes(),
    Visit.syncIndexes(),
  ])
  app = createApp({
    securityConfig: { publicOrigin: origin, trustProxy: false },
    jwtConfig,
  })
})

afterAll(disconnectTestDatabase)

beforeEach(async () => {
  await clearCollections(AuthSession, Visit, AssistedPerson, User)
})

async function createSessionToken(user) {
  const session = await createSession(sessionData({
    userId: user._id,
    currentRefreshHash: randomBytes(16).toString('hex'),
  }))
  return issueAccessToken(
    { userId: String(user._id), sessionId: String(session._id), expiresAt: session.expiresAt },
    jwtConfig,
  )
}

async function createCoordinator(email = 'coordinacion@cuidalia.example') {
  const user = await createUser(userData({ name: 'Coordinación Ejemplo', email, role: 'coordinador' }))
  return { user, token: await createSessionToken(user) }
}

async function createCaregiver({ companyId = COMPANY_ID, email, name = 'Luis Ejemplo' }) {
  return User.create(userData({ name, email, role: 'cuidador', companyId }))
}

async function createPerson(companyId = COMPANY_ID, name = 'Ana Ejemplo') {
  return AssistedPerson.create(assistedPersonData({ name, companyId }))
}

async function createScheduledVisit({ companyId = COMPANY_ID, person, caregiver, startAt, endAt }) {
  return createVisit({
    companyId,
    assistedPersonId: person._id,
    caregiverId: caregiver._id,
    startAt: new Date(startAt),
    endAt: new Date(endAt),
  })
}

function getVisits(token, query = WEEK) {
  const req = request(app).get('/api/visits').query(query)
  return token ? req.set('Authorization', `Bearer ${token}`) : req
}

describe('GET /api/visits con Mongo real', () => {
  it('devuelve solo las visitas de la empresa que solapan el periodo, ordenadas y con el DTO acordado', async () => {
    const { token } = await createCoordinator()
    const person = await createPerson()
    const caregiver = await createCaregiver({ email: 'luis@cuidalia.example' })
    const otherPerson = await createPerson(OTHER_COMPANY_ID, 'Persona Ajena')
    const otherCaregiver = await createCaregiver({
      companyId: OTHER_COMPANY_ID,
      email: 'ajeno@cuidalia.example',
      name: 'Cuidador Ajeno',
    })

    const crossing = await createScheduledVisit({
      person,
      caregiver,
      startAt: '2026-12-06T22:00:00Z',
      endAt: '2026-12-07T00:00:00Z',
    })
    const midWeek = await createScheduledVisit({
      person,
      caregiver,
      startAt: '2026-12-08T08:00:00Z',
      endAt: '2026-12-08T10:00:00Z',
    })
    await createScheduledVisit({
      person,
      caregiver,
      startAt: '2026-12-06T21:00:00Z',
      endAt: WEEK.from,
    })
    await createScheduledVisit({
      person,
      caregiver,
      startAt: WEEK.to,
      endAt: '2026-12-14T01:00:00Z',
    })
    await createScheduledVisit({
      companyId: OTHER_COMPANY_ID,
      person: otherPerson,
      caregiver: otherCaregiver,
      startAt: '2026-12-08T09:00:00Z',
      endAt: '2026-12-08T11:00:00Z',
    })

    const response = await getVisits(token)

    expect(response.status).toBe(200)
    expect(response.headers['cache-control']).toBe('no-store')
    expect(response.body.visits.map((visit) => visit.id)).toEqual([
      String(crossing._id),
      String(midWeek._id),
    ])
    expect(response.body.visits[0]).toEqual({
      id: String(crossing._id),
      startAt: '2026-12-06T22:00:00.000Z',
      endAt: '2026-12-07T00:00:00.000Z',
      assistedPerson: { name: 'Ana Ejemplo' },
      caregiver: { id: String(caregiver._id), name: 'Luis Ejemplo' },
      status: 'scheduled',
    })
    for (const visit of response.body.visits) {
      expect(Object.keys(visit).sort()).toEqual([
        'assistedPerson',
        'caregiver',
        'endAt',
        'id',
        'startAt',
        'status',
      ])
    }
    expect(JSON.stringify(response.body)).not.toContain('Persona Ajena')
    expect(JSON.stringify(response.body)).not.toContain('passwordHash')
    expect(JSON.stringify(response.body)).not.toContain(String(COMPANY_ID))
  })

  it('desempata visitas con el mismo inicio por _id ascendente', async () => {
    const { token } = await createCoordinator()
    const person = await createPerson()
    const caregiver = await createCaregiver({ email: 'luis@cuidalia.example' })

    const first = await createScheduledVisit({
      person,
      caregiver,
      startAt: '2026-12-08T09:00:00Z',
      endAt: '2026-12-08T10:00:00Z',
    })
    const second = await createScheduledVisit({
      person,
      caregiver,
      startAt: '2026-12-08T09:00:00Z',
      endAt: '2026-12-08T11:00:00Z',
    })

    const response = await getVisits(token)

    expect(response.status).toBe(200)
    expect(response.body.visits.map((visit) => visit.id)).toEqual(
      [String(first._id), String(second._id)].sort(),
    )
  })

  it('devuelve caregiver en null sin romper la respuesta si la referencia no es válida en la empresa', async () => {
    const { token } = await createCoordinator()
    const person = await createPerson()
    const otherCaregiver = await createCaregiver({
      companyId: OTHER_COMPANY_ID,
      email: 'ajeno@cuidalia.example',
      name: 'Cuidador Ajeno',
    })
    await Visit.create({
      companyId: COMPANY_ID,
      assistedPersonId: person._id,
      caregiverId: otherCaregiver._id,
      startAt: new Date('2026-12-08T08:00:00Z'),
      endAt: new Date('2026-12-08T10:00:00Z'),
    })

    const response = await getVisits(token)

    expect(response.status).toBe(200)
    expect(response.body.visits).toHaveLength(1)
    expect(response.body.visits[0].assistedPerson).toEqual({ name: 'Ana Ejemplo' })
    expect(response.body.visits[0].caregiver).toBeNull()
    expect(JSON.stringify(response.body)).not.toContain('Cuidador Ajeno')
  })

  it('responde 200 con lista vacía en un periodo sin visitas', async () => {
    const { token } = await createCoordinator()

    const response = await getVisits(token)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ visits: [] })
  })

  it('exige sesión y rol coordinador en la app real antes de validar el periodo', async () => {
    const anonymous = await getVisits(null)
    expect(anonymous.status).toBe(401)
    expect(anonymous.body.error.code).toBe('ACCESS_TOKEN_MISSING')

    const caregiver = await createCaregiver({ email: 'cuidador@cuidalia.example' })
    const caregiverToken = await createSessionToken(caregiver)
    const forbidden = await getVisits(caregiverToken, { from: WEEK.to, to: WEEK.from })
    expect(forbidden.status).toBe(403)
    expect(forbidden.body.error.code).toBe('INSUFFICIENT_ROLE')

    const { token } = await createCoordinator()
    const invalid = await getVisits(token, { from: WEEK.to, to: WEEK.from })
    expect(invalid.status).toBe(400)
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR')
    expect(invalid.body.error.details).toEqual([
      { field: 'to', message: 'El fin debe ser posterior al inicio.' },
    ])
  })

  it('responde 503, no 401, cuando la conexión real se cierra', async () => {
    const { token } = await createCoordinator()
    const database = mongoose.connection.name
    const base = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(/\/+$/, '')
    await disconnectDB()
    try {
      const response = await getVisits(token)

      expect(response.status).toBe(503)
      expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE')
    } finally {
      await connectDB(`${base}/${database}`)
    }
  }, 20000)
})
