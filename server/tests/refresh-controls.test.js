import express from 'express'
import request from 'supertest'
import { expect, it, vi } from 'vitest'

import * as refreshRoutes from '../src/routes/refresh.js'
import { errorHandler } from '../src/middlewares/errorHandler.js'
import { createLoginIpRateLimit } from '../src/middlewares/loginRateLimit.js'
import { createValidateOrigin } from '../src/middlewares/requireAllowedOrigin.js'
import { generateCsrfToken } from '../src/utils/csrfToken.js'
import { generateRefreshToken } from '../src/utils/refreshToken.js'

const origin = 'https://cuidalia.example'
const csrfToken = generateCsrfToken()
const cookie = `refreshToken=${generateRefreshToken()}`
const session = {
  _id: '507f1f77bcf86cd799439011', userId: '507f1f77bcf86cd799439012',
  expiresAt: new Date(Date.now() + 60_000), revokedAt: null, match: 'consumed', csrfToken,
}

function fixture() {
  const app = express()
  const findSessionByRefreshHash = vi.fn().mockResolvedValue(session)
  const findUserById = vi.fn().mockResolvedValue({ isActive: true })
  const handleRefresh = vi.fn((_req, res) => res.status(204).end())
  app.post('/login', createLoginIpRateLimit({ limit: 1 }), (_req, res) => res.status(204).end())
  app.use(refreshRoutes.createRefreshRouter({
    validateOrigin: createValidateOrigin(origin), findSessionByRefreshHash, findUserById, handleRefresh,
    ipLimit: 4, sessionLimit: 1,
  }))
  app.use(errorHandler)
  const refresh = (csrf = csrfToken) => request(app).post('/refresh').set('Origin', origin)
    .set('Cookie', cookie).set('X-CSRF-Token', csrf)
  return { app, refresh, handleRefresh, findSessionByRefreshHash }
}

it('cuenta IP antes de origen y cookie, con cuota independiente de login', async () => {
  const { app, refresh, findSessionByRefreshHash, handleRefresh } = fixture()
  await request(app).post('/login').expect(204)
  await request(app).post('/login').expect(429)
  await request(app).post('/refresh').expect(403)
  await request(app).post('/refresh').set('Origin', origin).expect(401)
  await request(app).post('/refresh').set('Origin', origin).expect(401)
  await request(app).post('/refresh').set('Origin', origin).expect(401)
  const rejected = await refresh().expect(429)
  expect(Number(rejected.headers['retry-after'])).toBeGreaterThan(0)
  expect(rejected.headers['set-cookie']).toBeUndefined()
  expect(rejected.headers['cache-control']).toBe('no-store')
  expect(findSessionByRefreshHash).not.toHaveBeenCalled()
  expect(handleRefresh).not.toHaveBeenCalled()
})

it('solo CSRF válido consume cuota de la sesión, incluso con cookie consumida', async () => {
  const { refresh, handleRefresh } = fixture()
  const invalid = await refresh('incorrecto').expect(403)
  expect(invalid.body.error.code).toBe('CSRF_INVALID')
  expect(invalid.headers['set-cookie']).toBeUndefined()
  expect(handleRefresh).not.toHaveBeenCalled()
  await refresh().expect(204)
  const blocked = await refresh().set('Cookie', `refreshToken=${generateRefreshToken()}`).expect(429)
  expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0)
  expect(blocked.headers['set-cookie']).toBeUndefined()
  expect(handleRefresh).toHaveBeenCalledTimes(1)
})
