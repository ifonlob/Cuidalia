import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'

import { createLoginIpRateLimit } from '../src/middlewares/loginRateLimit.js'

function createApp(options) {
  const app = express()
  app.post('/login', createLoginIpRateLimit(options), (_req, res) => res.json({ ok: true }))
  return app
}

describe('createLoginIpRateLimit', () => {
  it('permite hasta el límite y después responde 429 con Retry-After', async () => {
    const app = createApp({ limit: 2, windowMs: 60_000 })

    expect((await request(app).post('/login')).status).toBe(200)
    expect((await request(app).post('/login')).status).toBe(200)

    const blocked = await request(app).post('/login')

    expect(blocked.status).toBe(429)
    expect(blocked.body).toEqual({
      error: { code: 'RATE_LIMIT_EXCEEDED', message: expect.any(String) },
    })
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThanOrEqual(1)
    expect(blocked.headers['cache-control']).toBe('no-store')
  })

  it('no confía en X-Forwarded-For si trust proxy está desactivado', async () => {
    const app = createApp({ limit: 1, windowMs: 60_000 })

    expect((await request(app).post('/login').set('X-Forwarded-For', '203.0.113.1')).status).toBe(200)
    expect((await request(app).post('/login').set('X-Forwarded-For', '203.0.113.2')).status).toBe(429)
  })

  it('separa cubos por IP cuando trust proxy está configurado', async () => {
    const app = createApp({ limit: 1, windowMs: 60_000 })
    app.set('trust proxy', 1)

    expect((await request(app).post('/login').set('X-Forwarded-For', '203.0.113.1')).status).toBe(200)
    expect((await request(app).post('/login').set('X-Forwarded-For', '203.0.113.2')).status).toBe(200)
    expect((await request(app).post('/login').set('X-Forwarded-For', '203.0.113.1')).status).toBe(429)
  })

  it.each([
    [{ limit: 0 }, /limit/],
    [{ limit: 1.5 }, /limit/],
    [{ windowMs: 0 }, /windowMs/],
  ])('rechaza configuración inválida %p', (options, message) => {
    expect(() => createLoginIpRateLimit(options)).toThrow(message)
  })
})
