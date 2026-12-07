import { randomBytes } from 'node:crypto'
import express from 'express'
import jwt from 'jsonwebtoken'
import { Types } from 'mongoose'
import request from 'supertest'
import { expect, it, vi } from 'vitest'

import { loadJwtConfig } from '../src/config/jwt.js'
import { createAuthenticate } from '../src/middlewares/authenticate.js'
import { requireRole } from '../src/middlewares/requireRole.js'

const secret = randomBytes(32)
const config = loadJwtConfig({ JWT_SECRET: secret.toString('base64') })
const userId = new Types.ObjectId()
const sessionId = new Types.ObjectId()
const companyId = new Types.ObjectId()

function createTestApp({ role = 'cuidador', allowedRoles = ['coordinador'], authenticate = true } = {}) {
  const app = express()
  const controller = vi.fn((_req, res) => res.sendStatus(204))
  const readIdentity = createAuthenticate({
    config,
    findSessionById: async () => ({ userId, revokedAt: null, expiresAt: new Date(Date.now() + 60_000) }),
    findUserById: async () => ({ _id: userId, name: 'Usuario de prueba', email: 'usuario@cuidalia.example', companyId, isActive: true, role }),
  })
  const middleware = authenticate ? [readIdentity] : []
  app.post('/protected/:role', express.json(), ...middleware, requireRole(...allowedRoles), controller)

  const token = jwt.sign({ sub: userId.toHexString(), sid: sessionId.toHexString() }, secret, {
    algorithm: 'HS256', issuer: 'cuidalia-api', audience: 'cuidalia-api', expiresIn: 60,
  })
  return { app, token, controller }
}

it.each([
  ['coordinador', ['coordinador']],
  ['cuidador', ['coordinador', 'cuidador']],
])('permite continuar a %s cuando su rol persistido está autorizado', async (role, allowedRoles) => {
  const { app, token, controller } = createTestApp({ role, allowedRoles })
  const response = await request(app).post('/protected/otro').set('Authorization', `Bearer ${token}`)

  expect(response.status).toBe(204)
  expect(controller).toHaveBeenCalledTimes(1)
})

it('deniega un rol no permitido aunque el cliente envíe el rol autorizado en las cuatro entradas', async () => {
  const { app, token, controller } = createTestApp()
  const response = await request(app).post('/protected/coordinador?role=coordinador')
    .set('Authorization', `Bearer ${token}`)
    .set('X-Role', 'coordinador')
    .send({ role: 'coordinador' })

  expect(response.status).toBe(403)
  expect(response.body.error.code).toBe('INSUFFICIENT_ROLE')
  expect(controller).not.toHaveBeenCalled()
})

it('deniega el acceso si la ruta no ha ejecutado la autenticación', async () => {
  const { app, token, controller } = createTestApp({ authenticate: false })
  const response = await request(app).post('/protected/coordinador').set('Authorization', `Bearer ${token}`)

  expect(response.status).toBe(401)
  expect(response.body.error.code).toBe('SESSION_INVALID')
  expect(controller).not.toHaveBeenCalled()
})

it('falla al configurar una ruta sin ningún rol permitido', () => {
  expect(() => requireRole()).toThrow(/rol/i)
})
