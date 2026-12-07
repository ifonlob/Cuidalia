import { randomBytes } from 'node:crypto'
import express from 'express'
import jwt from 'jsonwebtoken'
import { Types } from 'mongoose'
import request from 'supertest'
import { expect, it, vi } from 'vitest'

import app from '../src/app.js'
import { loadJwtConfig } from '../src/config/jwt.js'
import { getMe } from '../src/controllers/me.js'
import { createAuthenticate } from '../src/middlewares/authenticate.js'

const secret = randomBytes(32)
const config = loadJwtConfig({ JWT_SECRET: secret.toString('base64') })

function createTestRoute() {
  const userId = new Types.ObjectId()
  const sessionId = new Types.ObjectId()
  const companyId = new Types.ObjectId()
  const user = { id: String(userId), name: 'Usuario de prueba', email: 'usuario@cuidalia.example', role: 'cuidador', companyId: String(companyId) }
  const findSessionById = vi.fn().mockResolvedValue({ userId, expiresAt: new Date(Date.now() + 120_000), revokedAt: null })
  const findUserById = vi.fn().mockResolvedValue({ _id: userId, name: user.name, email: user.email, role: user.role, companyId, isActive: true })
  const token = jwt.sign({ sub: String(userId), sid: String(sessionId) }, secret, {
    algorithm: 'HS256', issuer: 'cuidalia-api', audience: 'cuidalia-api', expiresIn: 60,
  })
  const testApp = express()
  const controller = vi.fn(getMe)
  testApp.get('/api/auth/me', createAuthenticate({ config, findSessionById, findUserById }), controller)
  return { testApp, controller, token, user, userId, sessionId, findSessionById, findUserById }
}

it('devuelve solo el usuario autenticado sin repetir lecturas', async () => {
  const route = createTestRoute()
  const response = await request(route.testApp).get('/api/auth/me').set('Authorization', `Bearer ${route.token}`)

  expect(response.status).toBe(200)
  expect(response.headers['cache-control']).toBe('no-store')
  expect(response.body).toEqual({ user: route.user })
  expect(route.findSessionById).toHaveBeenCalledExactlyOnceWith(route.sessionId)
  expect(route.findUserById).toHaveBeenCalledExactlyOnceWith(route.userId)
})

it('sin bearer no consulta persistencia ni ejecuta el controlador', async () => {
  const route = createTestRoute()
  const response = await request(route.testApp).get('/api/auth/me')

  expect(response.status).toBe(401)
  expect(response.body.error.code).toBe('ACCESS_TOKEN_MISSING')
  expect(response.headers['cache-control']).toBe('no-store')
  expect(route.findSessionById).not.toHaveBeenCalled()
  expect(route.findUserById).not.toHaveBeenCalled()
  expect(route.controller).not.toHaveBeenCalled()
})

it('no monta /api/auth/me en la aplicación sin configuración de arranque', async () => {
  const response = await request(app).get('/api/auth/me')
  expect(response.status).toBe(404)
})
