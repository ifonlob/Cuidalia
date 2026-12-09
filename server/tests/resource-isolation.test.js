import { randomBytes } from 'node:crypto'
import express from 'express'
import jwt from 'jsonwebtoken'
import { Types } from 'mongoose'
import request from 'supertest'
import { beforeEach, expect, it, vi } from 'vitest'

import { loadJwtConfig } from '../src/config/jwt.js'
import { createAuthenticate } from '../src/middlewares/authenticate.js'
import { errorHandler } from '../src/middlewares/errorHandler.js'
import { requireRole } from '../src/middlewares/requireRole.js'

// Prueba de contrato de QA-1. No usa rutas, modelos ni servicios de producción.
const secret = randomBytes(32)
const config = loadJwtConfig({ JWT_SECRET: secret.toString('base64') })
const companyA = new Types.ObjectId()
const companyB = new Types.ObjectId()

function createUser(name, role, companyId) {
  return {
    _id: new Types.ObjectId(),
    name,
    email: `${name.toLowerCase().replaceAll(' ', '.')}@cuidalia.example`,
    role,
    companyId,
    isActive: true,
  }
}

const caregiverA1 = createUser('Cuidadora A1', 'cuidador', companyA)
const caregiverA2 = createUser('Cuidador A2', 'cuidador', companyA)
const caregiverB1 = createUser('Cuidadora B1', 'cuidador', companyB)
const coordinatorA = createUser('Coordinador A', 'coordinador', companyA)
const coordinatorB = createUser('Coordinador B', 'coordinador', companyB)
const users = new Map(
  [caregiverA1, caregiverA2, caregiverB1, coordinatorA, coordinatorB]
    .map((user) => [user._id.toHexString(), user]),
)

function createResource(owner, companyId, title) {
  return {
    id: new Types.ObjectId().toHexString(),
    ownerId: owner._id.toHexString(),
    companyId: companyId.toHexString(),
    title,
  }
}

const resourceA1 = createResource(caregiverA1, companyA, 'Servicio ficticio de A1')
const resourceA2 = createResource(caregiverA2, companyA, 'Servicio ficticio de A2')
const resourceB1 = createResource(caregiverB1, companyB, 'Servicio ficticio de B1')
const resources = new Map(
  [resourceA1, resourceA2, resourceB1].map((resource) => [resource.id, resource]),
)

const sessions = new Map()
function createSession(user) {
  const session = {
    _id: new Types.ObjectId(),
    userId: user._id,
    revokedAt: null,
    expiresAt: new Date(Date.now() + 60_000),
  }
  sessions.set(session._id.toHexString(), session)
  return session
}

const sessionByUser = new Map(
  [caregiverA1, caregiverA2, caregiverB1, coordinatorA, coordinatorB]
    .map((user) => [user._id.toHexString(), createSession(user)]),
)

function tokenFor(user) {
  const session = sessionByUser.get(user._id.toHexString())
  return jwt.sign({ sub: user._id.toHexString(), sid: session._id.toHexString() }, secret, {
    algorithm: 'HS256',
    issuer: 'cuidalia-api',
    audience: 'cuidalia-api',
    expiresIn: 60,
  })
}

function findVisibleResource(id, user) {
  const resource = resources.get(id)
  if (!resource) return null
  if (resource.companyId !== user.companyId) return null
  if (user.role === 'cuidador' && resource.ownerId !== user.id) return null
  return resource
}

function createTestApp() {
  const app = express()
  const resourceController = vi.fn((req, res) => res.json({
    resource: { id: req.resource.id, title: req.resource.title },
  }))
  const coordinatorController = vi.fn((_req, res) => res.status(204).end())
  const authenticate = createAuthenticate({
    config,
    findSessionById: async (id) => sessions.get(id.toHexString()) ?? null,
    findUserById: async (id) => users.get(id.toHexString()) ?? null,
  })

  app.get(
    '/test/resources/:id',
    authenticate,
    requireRole('cuidador', 'coordinador'),
    (req, res, next) => {
      const resource = findVisibleResource(req.params.id, req.user)
      if (!resource) {
        return next(Object.assign(new Error('Recurso no encontrado.'), { status: 404 }))
      }
      req.resource = resource
      return resourceController(req, res)
    },
  )
  app.post('/test/coordinator-only', authenticate, requireRole('coordinador'), coordinatorController)
  app.use(errorHandler)

  return { app, resourceController, coordinatorController }
}

let harness
beforeEach(() => {
  harness = createTestApp()
})

function getResource(user, resourceId) {
  return request(harness.app)
    .get(`/test/resources/${resourceId}`)
    .set('Authorization', `Bearer ${tokenFor(user)}`)
}

function postCoordinatorOnly(user) {
  return request(harness.app)
    .post('/test/coordinator-only')
    .set('Authorization', `Bearer ${tokenFor(user)}`)
}

it('permite al cuidador leer su propio recurso', async () => {
  const response = await getResource(caregiverA1, resourceA1.id)

  expect(response.status).toBe(200)
  expect(response.body).toEqual({
    resource: { id: resourceA1.id, title: resourceA1.title },
  })
  expect(harness.resourceController).toHaveBeenCalledTimes(1)
})

it.each([
  ['otro cuidador de la misma empresa', caregiverA2, resourceA1],
  ['el mismo cuidador con el recurso de su compañero', caregiverA1, resourceA2],
  ['un cuidador leyendo un recurso de otra empresa', caregiverA1, resourceB1],
  ['el cuidador propietario desde otra empresa', caregiverB1, resourceA1],
])('%s recibe 404 al leer un recurso ajeno', async (_case, reader, resource) => {
  const response = await getResource(reader, resource.id)

  expect(response.status).toBe(404)
  expect(response.body).toEqual({
    error: { code: 'RESOURCE_NOT_FOUND', message: expect.any(String) },
  })
  expect(response.text).not.toContain(resource.id)
  expect(response.text).not.toContain(resource.title)
  expect(harness.resourceController).not.toHaveBeenCalled()
})

it('no distingue un recurso ajeno o de otra empresa de uno inexistente', async () => {
  const foreignCaregiver = await getResource(caregiverA1, resourceA2.id)
  const foreignCompany = await getResource(caregiverA1, resourceB1.id)
  const missing = await getResource(caregiverA1, new Types.ObjectId().toHexString())

  for (const response of [foreignCaregiver, foreignCompany, missing]) {
    expect(response.status).toBe(404)
  }
  expect(foreignCaregiver.body).toEqual(missing.body)
  expect(foreignCompany.body).toEqual(missing.body)
  expect(foreignCaregiver.text).toBe(missing.text)
  expect(foreignCompany.text).toBe(missing.text)
})

it('permite al coordinador leer recursos de su empresa y oculta los de otra', async () => {
  const own = await getResource(coordinatorA, resourceA1.id)
  const foreign = await getResource(coordinatorB, resourceA1.id)

  expect(own.status).toBe(200)
  expect(own.body.resource.id).toBe(resourceA1.id)
  expect(foreign.status).toBe(404)
  expect(foreign.body.error.code).toBe('RESOURCE_NOT_FOUND')
})

it('deniega a un cuidador una operación solo de coordinación sin ejecutar el controlador', async () => {
  const response = await postCoordinatorOnly(caregiverA1)

  expect(response.status).toBe(403)
  expect(response.body).toEqual({
    error: { code: 'INSUFFICIENT_ROLE', message: expect.any(String) },
  })
  expect(harness.coordinatorController).not.toHaveBeenCalled()
})

it('permite al coordinador la operación solo de coordinación', async () => {
  const response = await postCoordinatorOnly(coordinatorA)

  expect(response.status).toBe(204)
  expect(harness.coordinatorController).toHaveBeenCalledTimes(1)
})
