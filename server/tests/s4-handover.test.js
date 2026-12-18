import { randomBytes } from 'node:crypto'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { createApp } from '../src/app.js'
import AssistedPerson from '../src/models/AssistedPerson.js'
import AuthSession from '../src/models/AuthSession.js'
import CaregiverAbsence from '../src/models/CaregiverAbsence.js'
import User from '../src/models/User.js'
import Visit from '../src/models/Visit.js'
import { DEMO_COMPANY_ID, DEMO_PASSWORD } from '../src/seeds/demoUsers.js'
import { seedAbsences } from '../src/seeds/absences.js'
import { SECOND_COMPANY_ID } from '../src/seeds/quadrants.js'
import { listVisitsAffectedByAbsences } from '../src/services/absences.js'
import {
  clearCollections,
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

// Reproducción del traspaso S1-S3 + RF-03 (S4-04): login real por HTTP con
// los usuarios sembrados y consultas directas de cuadrante y de afectados,
// para ambos roles y las dos empresas ficticias.
const ORIGIN = 'https://cuidalia.example'
const WEEK = { from: '2026-12-06T23:00:00Z', to: '2026-12-13T23:00:00Z' }

let app

beforeAll(async () => {
  await connectTestDatabase('s4_handover')
  await Promise.all([
    User.syncIndexes(),
    AuthSession.syncIndexes(),
    AssistedPerson.syncIndexes(),
    Visit.syncIndexes(),
    CaregiverAbsence.syncIndexes(),
  ])
  app = createApp({
    securityConfig: { publicOrigin: ORIGIN, trustProxy: false },
    jwtConfig: { secret: randomBytes(32) },
  })
})

afterAll(disconnectTestDatabase)

beforeEach(async () => {
  await clearCollections(CaregiverAbsence, AuthSession, Visit, AssistedPerson, User)
  await seedAbsences()
})

function login(email, password = DEMO_PASSWORD) {
  return request(app)
    .post('/api/auth/login')
    .set('Origin', ORIGIN)
    .set('X-Cuidalia-Client', 'web')
    .send({ email, password })
}

describe('traspaso S4-04: login por rol', () => {
  it('inicia sesión con el coordinador y con la cuidadora de la empresa demo', async () => {
    const coordinator = await login('coordinacion@cuidalia.example')
    expect(coordinator.status).toBe(200)
    expect(coordinator.body.accessToken).toEqual(expect.any(String))
    expect(coordinator.body.user.role).toBe('coordinador')

    const caregiver = await login('ana@cuidalia.example')
    expect(caregiver.status).toBe(200)
    expect(caregiver.body.user.role).toBe('cuidador')
    expect(caregiver.body.user).not.toHaveProperty('passwordHash')
  })

  it('rechaza contraseña incorrecta y cuenta inactiva con el mismo error genérico', async () => {
    const wrongPassword = await login('ana@cuidalia.example', 'no-es-la-clave')
    expect(wrongPassword.status).toBe(401)
    expect(wrongPassword.body.error.code).toBe('INVALID_CREDENTIALS')

    const inactive = await login('inactivo@cuidalia.example')
    expect(inactive.status).toBe(401)
    expect(inactive.body.error.code).toBe('INVALID_CREDENTIALS')
  })
})

describe('traspaso S4-04: cuadrante por rol y empresa', () => {
  it('el coordinador demo ve sus visitas; la cuidadora recibe 403 y sin token 401', async () => {
    const { body } = await login('coordinacion@cuidalia.example')
    const coordinatorToken = body.accessToken

    const allowed = await request(app)
      .get('/api/visits')
      .query(WEEK)
      .set('Authorization', `Bearer ${coordinatorToken}`)
    expect(allowed.status).toBe(200)
    expect(allowed.body.visits.map((visit) => visit.assistedPerson.name)).toEqual([
      'María Ejemplo',
      'Jorge Ejemplo',
      'María Ejemplo',
    ])

    const caregiverLogin = await login('ana@cuidalia.example')
    const forbidden = await request(app)
      .get('/api/visits')
      .query(WEEK)
      .set('Authorization', `Bearer ${caregiverLogin.body.accessToken}`)
    expect(forbidden.status).toBe(403)

    const anonymous = await request(app).get('/api/visits').query(WEEK)
    expect(anonymous.status).toBe(401)
  })

  it('la coordinación de la segunda empresa solo ve la visita de su empresa', async () => {
    const { body } = await login('coordinacion2@cuidalia.example')
    expect(body.user.role).toBe('coordinador')

    const response = await request(app)
      .get('/api/visits')
      .query(WEEK)
      .set('Authorization', `Bearer ${body.accessToken}`)

    expect(response.status).toBe(200)
    expect(response.body.visits).toHaveLength(1)
    expect(response.body.visits[0].assistedPerson).toEqual({ name: 'Lucía Ejemplo' })
    expect(JSON.stringify(response.body)).not.toContain('María Ejemplo')
  })
})

describe('traspaso S4-04: consulta directa de afectados RF-03', () => {
  it('devuelve solo V1 en la demo, la visita de Lucía en la segunda empresa y nada cruzado', async () => {
    const ana = await User.findOne({ email: 'ana@cuidalia.example' }).lean()
    const carmen = await User.findOne({ email: 'carmen@cuidalia.example' }).lean()

    const demoAffected = await listVisitsAffectedByAbsences(DEMO_COMPANY_ID, ana._id)
    expect(demoAffected.map((visit) => visit.startAt.toISOString())).toEqual([
      '2027-01-14T07:30:00.000Z',
    ])

    const secondAffected = await listVisitsAffectedByAbsences(
      SECOND_COMPANY_ID,
      carmen._id,
    )
    expect(secondAffected).toHaveLength(1)
    expect(secondAffected[0].assistedPerson).toEqual({ name: 'Lucía Ejemplo' })

    await expect(
      listVisitsAffectedByAbsences(DEMO_COMPANY_ID, carmen._id),
    ).resolves.toEqual([])
    await expect(
      listVisitsAffectedByAbsences(SECOND_COMPANY_ID, ana._id),
    ).resolves.toEqual([])
  })
})
