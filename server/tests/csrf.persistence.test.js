import { Types } from 'mongoose'
import express from 'express'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import AuthSession from '../src/models/AuthSession.js'
import User from '../src/models/User.js'
import { createCsrfRouter } from '../src/routes/csrf.js'
import { findSessionByRefreshHash } from '../src/services/sessions.js'
import { findUserById } from '../src/services/users.js'
import { generateCsrfToken } from '../src/utils/csrfToken.js'
import { generateRefreshToken, hashRefreshToken } from '../src/utils/refreshToken.js'
import { clearCollections, connectTestDatabase, disconnectTestDatabase } from './helpers/test-database.js'

const companyId = new Types.ObjectId()
const expiresAt = new Date(Date.now() + 60_000)

function app() {
  const testApp = express()
  testApp.use('/api/auth', createCsrfRouter({ findSessionByRefreshHash, findUserById }))
  return testApp
}

async function createUser(overrides = {}) {
  return User.create({
    name: 'Persona de prueba',
    email: `csrf-${new Types.ObjectId().toHexString()}@cuidalia.example`,
    passwordHash: 'hash-ficticio',
    role: 'cuidador',
    companyId,
    isActive: true,
    ...overrides,
  })
}

async function createSession(user, { match = 'current' } = {}) {
  const refreshToken = generateRefreshToken()
  const hash = hashRefreshToken(refreshToken)
  await AuthSession.create({
    userId: user._id,
    currentRefreshHash: match === 'current' ? hash : hashRefreshToken(generateRefreshToken()),
    consumedRefreshHashes: match === 'consumed' ? [hash] : [],
    csrfToken: generateCsrfToken(),
    expiresAt,
  })
  return refreshToken
}

beforeAll(async () => {
  await connectTestDatabase('csrf_be7')
})

beforeEach(async () => {
  await clearCollections(User, AuthSession)
})

afterAll(async () => {
  await disconnectTestDatabase()
})

describe('GET /api/auth/csrf con persistencia real', () => {
  it('devuelve el CSRF de una huella vigente sin modificar la sesión', async () => {
    const user = await createUser()
    const refreshToken = await createSession(user)
    const before = await AuthSession.findOne({ userId: user._id }).select('+csrfToken').lean()

    const response = await request(app())
      .get('/api/auth/csrf')
      .set('Cookie', `refreshToken=${refreshToken}`)

    expect(response.status).toBe(200)
    expect(response.body.csrfToken).toBe(before.csrfToken)
    expect(response.body.sessionId).toBe(String(before._id))

    const after = await AuthSession.findOne({ userId: user._id }).select('+csrfToken').lean()
    expect(after.expiresAt.getTime()).toBe(before.expiresAt.getTime())
    expect(after.currentRefreshHash).toBe(before.currentRefreshHash)
    expect(after.revokedAt).toBeNull()
  })

  it('acepta una huella consumida de una sesión activa', async () => {
    const user = await createUser()
    const refreshToken = await createSession(user, { match: 'consumed' })

    const response = await request(app())
      .get('/api/auth/csrf')
      .set('Cookie', `refreshToken=${refreshToken}`)

    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({ csrfToken: expect.any(String), sessionId: expect.any(String) })
  })

  it('rechaza una sesión revocada', async () => {
    const user = await createUser()
    const refreshToken = await createSession(user)
    await AuthSession.updateOne({ userId: user._id }, { $set: { revokedAt: new Date() } })

    const response = await request(app())
      .get('/api/auth/csrf')
      .set('Cookie', `refreshToken=${refreshToken}`)

    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('REFRESH_TOKEN_INVALID')
  })

  it('rechaza un usuario inactivo', async () => {
    const user = await createUser({ isActive: false })
    const refreshToken = await createSession(user)

    const response = await request(app())
      .get('/api/auth/csrf')
      .set('Cookie', `refreshToken=${refreshToken}`)

    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('REFRESH_TOKEN_INVALID')
  })

  it('rechaza una cookie desconocida', async () => {
    const response = await request(app())
      .get('/api/auth/csrf')
      .set('Cookie', `refreshToken=${generateRefreshToken()}`)

    expect(response.status).toBe(401)
  })
})
