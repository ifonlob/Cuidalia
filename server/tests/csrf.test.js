import express from 'express'
import { mongo, Types } from 'mongoose'
import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'

import app from '../src/app.js'
import { createCsrfRouter } from '../src/routes/csrf.js'
import { generateCsrfToken } from '../src/utils/csrfToken.js'
import { generateRefreshToken } from '../src/utils/refreshToken.js'

const now = new Date('2026-12-06T12:00:00.000Z')
const userId = new Types.ObjectId()
const sessionId = new Types.ObjectId()
const csrfToken = generateCsrfToken()
const refreshToken = generateRefreshToken()

function session(overrides = {}) {
  return {
    _id: sessionId,
    userId,
    expiresAt: new Date(now.getTime() + 60_000),
    revokedAt: null,
    match: 'current',
    csrfToken,
    ...overrides,
  }
}

function createApp({ lookup = session(), user = { _id: userId, isActive: true } } = {}) {
  const findSessionByRefreshHash = vi.fn().mockResolvedValue(lookup)
  const findUserById = vi.fn().mockResolvedValue(user)
  const app = express()
  app.use('/api/auth', createCsrfRouter({ findSessionByRefreshHash, findUserById, now: () => now }))
  return { app, findSessionByRefreshHash, findUserById }
}

describe('GET /api/auth/csrf', () => {
  it('devuelve el CSRF y el sessionId de una sesión activa', async () => {
    const { app, findSessionByRefreshHash } = createApp()

    const response = await request(app)
      .get('/api/auth/csrf')
      .set('Cookie', `refreshToken=${refreshToken}`)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ csrfToken, sessionId: String(sessionId) })
    expect(response.headers['cache-control']).toBe('no-store')
    expect(response.headers['set-cookie']).toBeUndefined()
    expect(findSessionByRefreshHash).toHaveBeenCalledOnce()
  })

  it('no requiere bearer', async () => {
    const { app } = createApp()

    const response = await request(app)
      .get('/api/auth/csrf')
      .set('Cookie', `refreshToken=${refreshToken}`)

    expect(response.status).toBe(200)
    expect(response.request.getHeader('authorization')).toBeUndefined()
  })

  it.each([
    ['sin cookie', undefined],
    ['cookie vacía', ''],
    ['token inválido', 'x'],
  ])('responde 401 REFRESH_TOKEN_INVALID con %s', async (_name, token) => {
    const { app } = createApp()
    const req = request(app).get('/api/auth/csrf')
    if (token !== undefined) req.set('Cookie', `refreshToken=${token}`)

    const response = await req

    expect(response.status).toBe(401)
    expect(response.body).toEqual({
      error: { code: 'REFRESH_TOKEN_INVALID', message: expect.any(String) },
    })
    expect(response.headers['cache-control']).toBe('no-store')
    expect(response.headers['set-cookie']).toBeUndefined()
  })

  it('responde 401 si la sesión no está activa', async () => {
    const { app } = createApp({ lookup: session({ revokedAt: new Date(now.getTime() - 1) }) })

    const response = await request(app)
      .get('/api/auth/csrf')
      .set('Cookie', `refreshToken=${refreshToken}`)

    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('REFRESH_TOKEN_INVALID')
  })

  it('responde 503 ante un fallo de MongoDB', async () => {
    const routerApp = express()
    const findSessionByRefreshHash = vi.fn().mockRejectedValue(new mongo.MongoNetworkError('sin conexión'))
    routerApp.use('/api/auth', createCsrfRouter({
      findSessionByRefreshHash,
      findUserById: vi.fn(),
      now: () => now,
    }))

    const response = await request(routerApp)
      .get('/api/auth/csrf')
      .set('Cookie', `refreshToken=${refreshToken}`)

    expect(response.status).toBe(503)
    expect(response.body).toEqual({
      error: { code: 'SERVICE_UNAVAILABLE', message: expect.any(String) },
    })
    expect(response.headers['cache-control']).toBe('no-store')
  })

  it('responde 500 sin detalles ante un error inesperado', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const routerApp = express()
    const findSessionByRefreshHash = vi.fn().mockRejectedValue(new Error('detalle privado'))
    routerApp.use('/api/auth', createCsrfRouter({
      findSessionByRefreshHash,
      findUserById: vi.fn(),
      now: () => now,
    }))

    const response = await request(routerApp)
      .get('/api/auth/csrf')
      .set('Cookie', `refreshToken=${refreshToken}`)

    expect(response.status).toBe(500)
    expect(response.body).toEqual({
      error: { code: 'INTERNAL_ERROR', message: expect.any(String) },
    })
    expect(response.text).not.toContain('detalle privado')
    expect(log).toHaveBeenCalled()
  })
})

describe('aplicación real', () => {
  it('monta GET /api/auth/csrf y responde 401 sin cookie', async () => {
    const response = await request(app).get('/api/auth/csrf')

    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('REFRESH_TOKEN_INVALID')
    expect(response.headers['cache-control']).toBe('no-store')
  })
})
