import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'

import { createLoginEmailGuard } from '../src/middlewares/loginEmailGuard.js'
import { createLoginFailureLimiter } from '../src/services/loginFailures.js'

function createApp({ maxFailures = 2 } = {}) {
  const limiter = createLoginFailureLimiter({ maxFailures, windowMs: 60_000 })
  const app = express()
  app.use(express.json())
  app.post(
    '/login',
    createLoginEmailGuard({ failureLimiter: limiter }),
    (req, res) => {
      limiter.recordFailure(req.loginFailureKey)
      return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Email o contraseña incorrectos.' } })
    },
  )
  app.post('/login-ok', createLoginEmailGuard({ failureLimiter: limiter }), (req, res) => {
    limiter.reset(req.loginFailureKey)
    return res.json({ ok: true })
  })
  return { app, limiter }
}

describe('createLoginEmailGuard', () => {
  it('normaliza el email y bloquea tras los fallos permitidos', async () => {
    const { app } = createApp({ maxFailures: 2 })

    expect((await request(app).post('/login').send({ email: ' A@Cuidalia.Example ' })).status).toBe(401)
    expect((await request(app).post('/login').send({ email: 'a@cuidalia.example' })).status).toBe(401)

    const blocked = await request(app).post('/login').send({ email: 'a@cuidalia.example' })

    expect(blocked.status).toBe(429)
    expect(blocked.body.error.code).toBe('RATE_LIMIT_EXCEEDED')
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThanOrEqual(1)
    expect(blocked.headers['cache-control']).toBe('no-store')
  })

  it('no cuenta cuerpos sin email y deja que la validación responda', async () => {
    const { app } = createApp()

    expect((await request(app).post('/login').send({ password: 'x' })).status).toBe(401)
    expect((await request(app).post('/login').send({ password: 'x' })).status).toBe(401)
  })

  it('un login correcto reinicia los fallos', async () => {
    const { app } = createApp({ maxFailures: 2 })

    expect((await request(app).post('/login').send({ email: 'a@cuidalia.example' })).status).toBe(401)
    expect((await request(app).post('/login-ok').send({ email: 'a@cuidalia.example' })).status).toBe(200)
    expect((await request(app).post('/login').send({ email: 'a@cuidalia.example' })).status).toBe(401)
    expect((await request(app).post('/login').send({ email: 'a@cuidalia.example' })).status).toBe(401)
    expect((await request(app).post('/login').send({ email: 'a@cuidalia.example' })).status).toBe(429)
  })
})
