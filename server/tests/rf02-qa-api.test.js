import { randomBytes } from 'node:crypto'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { createApp } from '../src/app.js'
import { connectDB, disconnectDB } from '../src/config/db.js'
import AssistedPerson from '../src/models/AssistedPerson.js'
import AuthSession from '../src/models/AuthSession.js'
import User from '../src/models/User.js'
import Visit from '../src/models/Visit.js'
import { DEMO_COMPANY_ID } from '../src/seeds/demoUsers.js'
import { seedQuadrants } from '../src/seeds/quadrants.js'
import { createSession } from '../src/services/sessions.js'
import { createVisit } from '../src/services/visits.js'
import { issueAccessToken } from '../src/utils/issueAccessToken.js'
import {
  DEMO_PASSWORD_HASH,
  OTHER_COMPANY_ID,
  assistedPersonData,
  sessionData,
  userData,
} from './helpers/persistence-fixtures.js'
import {
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

const origin = 'https://cuidalia.example'
const jwtConfig = { secret: randomBytes(32) }
const DATABASE_NAME = 'rf02_qa_api'

const P01 = { from: '2026-12-06T23:00:00Z', to: '2026-12-13T23:00:00Z' }
const P02 = { from: '2026-12-20T23:00:00Z', to: '2026-12-27T23:00:00Z' }
const P03 = { from: '2026-12-13T23:00:00Z', to: '2026-12-20T23:00:00Z' }
const P04 = { from: '2026-03-22T23:00:00Z', to: '2026-03-29T22:00:00Z' }

let app
let tokens
let users
let people

const createdVisitIds = []
const cleanupCallbacks = []

function iso(value) {
  return new Date(value).toISOString()
}

function getVisits(token, query = P01) {
  const req = request(app).get('/api/visits').query(query)
  return token ? req.set('Authorization', `Bearer ${token}`) : req
}

function getVisitsRaw(token, queryString) {
  const req = request(app).get(`/api/visits?${queryString}`)
  return token ? req.set('Authorization', `Bearer ${token}`) : req
}

function trackVisit(visit) {
  createdVisitIds.push(visit._id)
  return visit
}

function expectValidationError(response, field, message) {
  expect(response.status).toBe(400)
  expect(response.body.error.code).toBe('VALIDATION_ERROR')
  expect(response.body.error.details).toEqual(
    expect.arrayContaining([expect.objectContaining({ field })]),
  )
  if (message) {
    expect(response.body.error.details).toContainEqual({ field, message })
  }
}

async function createSessionToken(user, { expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } = {}) {
  const session = await createSession(
    sessionData({
      userId: user._id,
      currentRefreshHash: randomBytes(16).toString('hex'),
      expiresAt,
    }),
  )
  const token = issueAccessToken(
    { userId: String(user._id), sessionId: String(session._id), expiresAt: session.expiresAt },
    jwtConfig,
  )
  return { session, token }
}

function signExpiredAccessToken(user, session) {
  const nowSeconds = Math.floor(Date.now() / 1000)
  return jwt.sign(
    {
      sub: String(user._id),
      sid: String(session._id),
      iat: nowSeconds - 120,
      exp: nowSeconds - 60,
    },
    jwtConfig.secret,
    { algorithm: 'HS256', issuer: 'cuidalia-api', audience: 'cuidalia-api' },
  )
}

beforeAll(async () => {
  await connectTestDatabase(DATABASE_NAME)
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

  await seedQuadrants()

  users = {
    demoCoordinator: await User.findOne({ email: 'coordinacion@cuidalia.example' }).lean(),
    secondCoordinator: await User.findOne({ email: 'coordinacion2@cuidalia.example' }).lean(),
    demoCaregiver: await User.findOne({ email: 'ana@cuidalia.example' }).lean(),
    secondCaregiver: await User.findOne({ email: 'carmen@cuidalia.example' }).lean(),
  }
  people = {
    demo: await AssistedPerson.findOne({ name: 'María Ejemplo', companyId: DEMO_COMPANY_ID }).lean(),
    second: await AssistedPerson.findOne({ name: 'Lucía Ejemplo', companyId: OTHER_COMPANY_ID }).lean(),
  }

  tokens = {
    demoCoordinator: (await createSessionToken(users.demoCoordinator)).token,
    secondCoordinator: (await createSessionToken(users.secondCoordinator)).token,
    demoCaregiver: (await createSessionToken(users.demoCaregiver)).token,
  }
})

afterEach(async () => {
  vi.restoreAllMocks()
  while (cleanupCallbacks.length > 0) {
    const cleanup = cleanupCallbacks.pop()
    await cleanup()
  }
  if (createdVisitIds.length > 0) {
    await Visit.deleteMany({ _id: { $in: createdVisitIds.splice(0) } })
  }
})

afterAll(disconnectTestDatabase)

describe('Bloque A · Periodo, solapamiento y límites', () => {
  it('QA-RF02-01 devuelve 200 con D-01, D-02 y D-03 y su horario completo', async () => {
    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(response.status).toBe(200)
    expect(response.body.visits.map((visit) => [visit.startAt, visit.endAt])).toEqual([
      [iso('2026-12-06T22:00:00Z'), iso('2026-12-07T00:00:00Z')],
      [iso('2026-12-07T07:00:00Z'), iso('2026-12-07T09:00:00Z')],
      [iso('2026-12-09T15:00:00Z'), iso('2026-12-09T17:00:00Z')],
    ])
  })

  it('QA-RF02-02 excluye D-04 porque termina exactamente en from', async () => {
    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(response.status).toBe(200)
    expect(response.body.visits.some((visit) => visit.startAt === iso('2026-12-06T21:00:00Z'))).toBe(false)
  })

  it('QA-RF02-03 excluye D-05 porque empieza exactamente en to', async () => {
    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(response.status).toBe(200)
    expect(response.body.visits.some((visit) => visit.startAt === iso('2026-12-13T23:00:00Z'))).toBe(false)
  })

  it('QA-RF02-04 devuelve D-05 como única visita en P-03', async () => {
    const response = await getVisits(tokens.demoCoordinator, P03)

    expect(response.status).toBe(200)
    expect(response.body.visits).toHaveLength(1)
    expect(response.body.visits[0]).toMatchObject({
      startAt: iso('2026-12-13T23:00:00Z'),
      endAt: iso('2026-12-14T01:00:00Z'),
    })
    expect(new Date(response.body.visits[0].endAt) > new Date(response.body.visits[0].startAt)).toBe(true)
  })

  it('QA-RF02-05 incluye F-04 aunque endAt quede fuera de to y muestra sus instantes completos', async () => {
    const visit = trackVisit(
      await createVisit({
        companyId: DEMO_COMPANY_ID,
        assistedPersonId: people.demo._id,
        caregiverId: users.demoCaregiver._id,
        startAt: new Date('2026-12-13T21:00:00Z'),
        endAt: new Date('2026-12-14T02:00:00Z'),
      }),
    )

    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(response.status).toBe(200)
    const fixture = response.body.visits.find((item) => item.id === String(visit._id))
    expect(fixture).toMatchObject({
      startAt: iso('2026-12-13T21:00:00Z'),
      endAt: iso('2026-12-14T02:00:00Z'),
    })
  })

  it('QA-RF02-06 devuelve 200 con { visits: [] } en el periodo vacío P-02', async () => {
    const response = await getVisits(tokens.demoCoordinator, P02)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ visits: [] })
  })

  it('QA-RF02-07 rechaza con 400 si falta from o to y no consulta visitas', async () => {
    const findSpy = vi.spyOn(Visit, 'find')

    const withoutFrom = await getVisits(tokens.demoCoordinator, { to: P01.to })
    expectValidationError(withoutFrom, 'from')
    const withoutTo = await getVisits(tokens.demoCoordinator, { from: P01.from })
    expectValidationError(withoutTo, 'to')
    expect(findSpy).not.toHaveBeenCalled()
  })

  it('QA-RF02-08 rechaza parámetros repetidos from o to con 400', async () => {
    const repeatedFrom = `from=${encodeURIComponent(P01.from)}&from=${encodeURIComponent(P01.from)}&to=${encodeURIComponent(P01.to)}`
    const repeatedTo = `from=${encodeURIComponent(P01.from)}&to=${encodeURIComponent(P01.to)}&to=${encodeURIComponent(P01.to)}`

    const responseFrom = await getVisitsRaw(tokens.demoCoordinator, repeatedFrom)
    expectValidationError(responseFrom, 'from')

    const responseTo = await getVisitsRaw(tokens.demoCoordinator, repeatedTo)
    expectValidationError(responseTo, 'to')
  })

  it('QA-RF02-09 rechaza una fecha con desfase horario en lugar de Z', async () => {
    const response = await getVisits(tokens.demoCoordinator, {
      from: '2026-12-06T22:00:00-03:00',
      to: P01.to,
    })

    expectValidationError(response, 'from')
  })

  it('QA-RF02-10 rechaza una fecha imposible sin normalizarla', async () => {
    const response = await getVisits(tokens.demoCoordinator, {
      from: '2026-02-30T00:00:00Z',
      to: P01.to,
    })

    expectValidationError(response, 'from')
  })

  it('QA-RF02-11 rechaza from igual a to y from posterior a to con details en to', async () => {
    const equal = await getVisits(tokens.demoCoordinator, { from: P01.from, to: P01.from })
    expectValidationError(equal, 'to', 'El fin debe ser posterior al inicio.')

    const reversed = await getVisits(tokens.demoCoordinator, { from: P01.to, to: P01.from })
    expectValidationError(reversed, 'to', 'El fin debe ser posterior al inicio.')
  })

  it('QA-RF02-12 acepta un periodo de exactamente 32 días', async () => {
    const response = await getVisits(tokens.demoCoordinator, {
      from: '2026-01-01T00:00:00Z',
      to: '2026-02-02T00:00:00Z',
    })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ visits: [] })
  })

  it('QA-RF02-13 rechaza un periodo de 32 días y un segundo', async () => {
    const response = await getVisits(tokens.demoCoordinator, {
      from: '2026-01-01T00:00:00Z',
      to: '2026-02-02T00:00:01Z',
    })

    expectValidationError(response, 'to', 'El periodo no puede superar los 32 días.')
  })

  it('QA-RF02-14 acepta el periodo de cambio de hora de marzo de 167 horas', async () => {
    const response = await getVisits(tokens.demoCoordinator, P04)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ visits: [] })
  })

  it('QA-RF02-15 acepta octubre de Madrid de 745 horas', async () => {
    const response = await getVisits(tokens.demoCoordinator, {
      from: '2026-09-30T22:00:00Z',
      to: '2026-10-31T23:00:00Z',
    })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ visits: [] })
  })
})

describe('Bloque B · Sesión, rol, precedencia y disponibilidad', () => {
  it('QA-RF02-16 responde 401 ACCESS_TOKEN_MISSING sin Authorization', async () => {
    const response = await getVisits(null, P01)

    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('ACCESS_TOKEN_MISSING')
  })

  it('QA-RF02-17 responde 401 ACCESS_TOKEN_INVALID ante token mal formado o con firma inválida, nunca 500', async () => {
    const malformed = await getVisits('no-es-un-jwt', P01)
    expect(malformed.status).toBe(401)
    expect(malformed.body.error.code).toBe('ACCESS_TOKEN_INVALID')

    const wrongSignature = jwt.sign(
      { sub: String(users.demoCoordinator._id), sid: String(users.demoCoordinator._id) },
      randomBytes(32),
      { algorithm: 'HS256', issuer: 'cuidalia-api', audience: 'cuidalia-api', expiresIn: 60 },
    )
    const invalid = await getVisits(wrongSignature, P01)
    expect(invalid.status).toBe(401)
    expect(invalid.body.error.code).toBe('ACCESS_TOKEN_INVALID')
  })

  it('QA-RF02-18 responde 401 ACCESS_TOKEN_EXPIRED y permite reintentar con un access renovado de la misma sesión', async () => {
    const { session, token: validToken } = await createSessionToken(users.demoCoordinator)
    const expiredToken = signExpiredAccessToken(users.demoCoordinator, session)

    const expired = await getVisits(expiredToken, P01)
    expect(expired.status).toBe(401)
    expect(expired.body.error.code).toBe('ACCESS_TOKEN_EXPIRED')

    const retried = await getVisits(validToken, P01)
    expect(retried.status).toBe(200)
  })

  it('QA-RF02-19 responde 403 INSUFFICIENT_ROLE a una sesión de cuidador con periodo válido', async () => {
    const response = await getVisits(tokens.demoCaregiver, P01)

    expect(response.status).toBe(403)
    expect(response.body.error.code).toBe('INSUFFICIENT_ROLE')
  })

  it('QA-RF02-20 comprueba el rol antes que el periodo en una sesión de cuidador', async () => {
    const response = await getVisits(tokens.demoCaregiver, { from: P01.to, to: P01.from })

    expect(response.status).toBe(403)
    expect(response.body.error.code).toBe('INSUFFICIENT_ROLE')
  })

  it('QA-RF02-21 comprueba la sesión antes que el rol y el periodo', async () => {
    const findSpy = vi.spyOn(Visit, 'find')
    const response = await getVisits(null, { from: P01.to, to: P01.from })

    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('ACCESS_TOKEN_MISSING')
    expect(findSpy).not.toHaveBeenCalled()
  })

  it('QA-RF02-22 devuelve 400 a coordinación con periodo inválido sin consultar MongoDB', async () => {
    const findSpy = vi.spyOn(Visit, 'find')
    const response = await getVisits(tokens.demoCoordinator, { from: P01.to, to: P01.from })

    expectValidationError(response, 'to', 'El fin debe ser posterior al inicio.')
    expect(findSpy).not.toHaveBeenCalled()
  })

  it('QA-RF02-23 responde 503 SERVICE_UNAVAILABLE, no 401 ni 500, con MongoDB cerrado', async () => {
    const database = mongoose.connection.name
    const base = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(/\/+$/, '')

    await disconnectDB()
    try {
      const response = await getVisits(tokens.demoCoordinator, P01)

      expect(response.status).toBe(503)
      expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE')
    } finally {
      await connectDB(`${base}/${database}`)
    }
  }, 20000)
})

describe('Bloque C · Ámbito y aislamiento', () => {
  it('QA-RF02-24 la coordinación demo no ve D-06 de la segunda empresa', async () => {
    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(response.status).toBe(200)
    expect(response.body.visits.some((visit) => visit.startAt === iso('2026-12-07T07:00:00Z') && visit.assistedPerson?.name === 'Lucía Ejemplo')).toBe(false)
    expect(JSON.stringify(response.body)).not.toContain('Lucía Ejemplo')
    expect(JSON.stringify(response.body)).not.toContain('Carmen Segunda')
  })

  it('QA-RF02-25 la coordinación de la segunda empresa solo ve D-06', async () => {
    const response = await getVisits(tokens.secondCoordinator, P01)

    expect(response.status).toBe(200)
    expect(response.body.visits).toHaveLength(1)
    expect(response.body.visits[0]).toMatchObject({
      startAt: iso('2026-12-07T07:00:00Z'),
      endAt: iso('2026-12-07T09:00:00Z'),
      assistedPerson: { name: 'Lucía Ejemplo' },
      caregiver: { name: 'Carmen Segunda' },
    })
    expect(JSON.stringify(response.body)).not.toContain('María Ejemplo')
    expect(JSON.stringify(response.body)).not.toContain('Jorge Ejemplo')
  })

  it('QA-RF02-26 ignora companyId en la query y devuelve la misma respuesta', async () => {
    const withoutParam = await getVisits(tokens.demoCoordinator, P01)
    const withParam = await getVisits(tokens.demoCoordinator, {
      ...P01,
      companyId: String(OTHER_COMPANY_ID),
    })

    expect(withParam.status).toBe(200)
    expect(withParam.body).toEqual(withoutParam.body)
  })

  it('QA-RF02-27 expone solo los campos del DTO sin companyId, documentos Mongoose ni datos privados', async () => {
    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(response.status).toBe(200)
    for (const visit of response.body.visits) {
      expect(Object.keys(visit).sort()).toEqual([
        'assistedPerson',
        'caregiver',
        'endAt',
        'id',
        'startAt',
        'status',
      ])
      expect(Object.keys(visit.assistedPerson)).toEqual(['name'])
      expect(Object.keys(visit.caregiver).sort()).toEqual(['id', 'name'])
    }
    const serialized = JSON.stringify(response.body)
    expect(serialized).not.toContain('companyId')
    expect(serialized).not.toContain('passwordHash')
    expect(serialized).not.toContain('@cuidalia.example')
  })

  it('QA-RF02-28 devuelve null en la referencia de otra empresa sin exponer su nombre ni 500', async () => {
    const foreignPersonVisit = await Visit.create({
      companyId: DEMO_COMPANY_ID,
      assistedPersonId: people.second._id,
      caregiverId: users.demoCaregiver._id,
      startAt: new Date('2026-12-08T09:00:00Z'),
      endAt: new Date('2026-12-08T10:00:00Z'),
    })
    const foreignCaregiverVisit = await Visit.create({
      companyId: DEMO_COMPANY_ID,
      assistedPersonId: people.demo._id,
      caregiverId: users.secondCaregiver._id,
      startAt: new Date('2026-12-08T11:00:00Z'),
      endAt: new Date('2026-12-08T12:00:00Z'),
    })
    createdVisitIds.push(foreignPersonVisit._id, foreignCaregiverVisit._id)

    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(response.status).toBe(200)
    const withForeignPerson = response.body.visits.find((visit) => visit.id === String(foreignPersonVisit._id))
    const withForeignCaregiver = response.body.visits.find((visit) => visit.id === String(foreignCaregiverVisit._id))
    expect(withForeignPerson.assistedPerson).toBeNull()
    expect(withForeignCaregiver.caregiver).toBeNull()
    const serialized = JSON.stringify(response.body)
    expect(serialized).not.toContain('Lucía Ejemplo')
    expect(serialized).not.toContain('Carmen Segunda')
  })

  it('QA-RF02-29 devuelve null en una referencia eliminada y conserva el resto de visitas', async () => {
    const person = await AssistedPerson.create(
      assistedPersonData({ name: 'Persona Eliminada' }),
    )
    const caregiver = await User.create(
      userData({
        name: 'Cuidador Eliminado',
        email: 'eliminado@cuidalia.example',
        role: 'cuidador',
        passwordHash: DEMO_PASSWORD_HASH,
      }),
    )
    const visit = trackVisit(
      await createVisit({
        companyId: DEMO_COMPANY_ID,
        assistedPersonId: person._id,
        caregiverId: caregiver._id,
        startAt: new Date('2026-12-08T13:00:00Z'),
        endAt: new Date('2026-12-08T14:00:00Z'),
      }),
    )
    cleanupCallbacks.push(async () => {
      await User.deleteMany({ _id: caregiver._id })
      await AssistedPerson.deleteMany({ _id: person._id })
    })

    await AssistedPerson.deleteOne({ _id: person._id })
    await User.deleteOne({ _id: caregiver._id })

    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(response.status).toBe(200)
    const resolved = response.body.visits.find((item) => item.id === String(visit._id))
    expect(resolved.assistedPerson).toBeNull()
    expect(resolved.caregiver).toBeNull()
    expect(response.body.visits.length).toBeGreaterThanOrEqual(4)
    expect(response.body.visits.some((item) => item.startAt === iso('2026-12-06T22:00:00Z'))).toBe(true)
  })
})

describe('Bloque D · DTO, proyección y orden', () => {
  it('QA-RF02-30 devuelve status scheduled, id string, assistedPerson { name } y caregiver { id, name }', async () => {
    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(response.status).toBe(200)
    for (const visit of response.body.visits) {
      expect(visit.status).toBe('scheduled')
      expect(typeof visit.id).toBe('string')
      expect(visit.id).toMatch(/^[a-f0-9]{24}$/)
      expect(visit.assistedPerson).toEqual({ name: expect.any(String) })
      expect(Object.keys(visit.caregiver).sort()).toEqual(['id', 'name'])
      expect(typeof visit.caregiver.id).toBe('string')
    }
  })

  it('QA-RF02-31 devuelve startAt y endAt en ISO 8601 UTC con Z', async () => {
    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(response.status).toBe(200)
    for (const visit of response.body.visits) {
      for (const value of [visit.startAt, visit.endAt]) {
        expect(value).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/)
        expect(new Date(value).toISOString()).toBe(value)
      }
    }
  })

  it('QA-RF02-32 ordena ascendentemente por startAt: D-01, D-02 y D-03', async () => {
    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(response.status).toBe(200)
    expect(response.body.visits.map((visit) => visit.startAt)).toEqual([
      iso('2026-12-06T22:00:00Z'),
      iso('2026-12-07T07:00:00Z'),
      iso('2026-12-09T15:00:00Z'),
    ])
  })

  it('QA-RF02-33 desempata mismo startAt por _id ascendente de forma estable', async () => {
    const first = trackVisit(
      await createVisit({
        companyId: DEMO_COMPANY_ID,
        assistedPersonId: people.demo._id,
        caregiverId: users.demoCaregiver._id,
        startAt: new Date('2026-12-08T09:00:00Z'),
        endAt: new Date('2026-12-08T10:00:00Z'),
      }),
    )
    const second = trackVisit(
      await createVisit({
        companyId: DEMO_COMPANY_ID,
        assistedPersonId: people.demo._id,
        caregiverId: users.demoCaregiver._id,
        startAt: new Date('2026-12-08T09:00:00Z'),
        endAt: new Date('2026-12-08T11:00:00Z'),
      }),
    )
    const expectedOrder = [String(first._id), String(second._id)].sort()
    const sameStartFilter = (visit) => visit.startAt === iso('2026-12-08T09:00:00Z')

    const firstResponse = await getVisits(tokens.demoCoordinator, P01)
    const secondResponse = await getVisits(tokens.demoCoordinator, P01)

    expect(firstResponse.status).toBe(200)
    expect(firstResponse.body.visits.filter(sameStartFilter).map((visit) => visit.id)).toEqual(expectedOrder)
    expect(secondResponse.body.visits.filter(sameStartFilter).map((visit) => visit.id)).toEqual(expectedOrder)
  })

  it('QA-RF02-34 distingue la lista vacía válida de un 503', async () => {
    const response = await getVisits(tokens.demoCoordinator, P02)

    expect(response.status).toBe(200)
    expect(response.status).not.toBe(503)
    expect(response.body).toEqual({ visits: [] })
  })
})

describe('Comprobación adicional de disponibilidad de MongoDB', () => {
  // DEF-01 (#185): fallo esperado hasta que el backend clasifique MongoServerSelectionError.
  // Cuando se corrija #185, esta prueba pasará y Vitest exigirá retirar `it.fails`.
  it.fails('QA-RF02-23-extra [DEF-01 #185] responde 503 SERVICE_UNAVAILABLE ante MongoServerSelectionError', async () => {
    const client = new mongoose.mongo.MongoClient('mongodb://127.0.0.1:1', {
      serverSelectionTimeoutMS: 100,
    })
    let selectionError
    try {
      await client.connect()
    } catch (error) {
      selectionError = error
    } finally {
      await client.close().catch(() => {})
    }
    expect(selectionError).toBeInstanceOf(mongoose.mongo.MongoServerSelectionError)

    const findSpy = vi.spyOn(Visit, 'find').mockImplementation(() => {
      throw selectionError
    })

    const response = await getVisits(tokens.demoCoordinator, P01)

    expect(findSpy).toHaveBeenCalled()
    expect(response.status).toBe(503)
    expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE')
  })
})
