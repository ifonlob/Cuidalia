import express from 'express'
import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'

import { createRequireClientHeader } from '../src/middlewares/requireClientHeader.js'

function createApp() {
  const app = express()
  app.post('/login', createRequireClientHeader(), (_req, res) => res.json({ ok: true }))
  return app
}

describe('createRequireClientHeader', () => {
  it('acepta exactamente web', async () => {
    const response = await request(createApp()).post('/login').set('X-Cuidalia-Client', 'web')

    expect(response.status).toBe(200)
    expect(response.headers['cache-control']).toBe('no-store')
  })

  it.each([
    ['cabecera ausente', undefined],
    ['vacía', ''],
    ['mayúsculas', 'Web'],
    ['otro valor', 'mobile'],
  ])('rechaza %s con 403', async (_name, value) => {
    const req = request(createApp()).post('/login')
    if (value !== undefined) req.set('X-Cuidalia-Client', value)
    const response = await req

    expect(response.status).toBe(403)
    expect(response.body).toEqual({
      error: { code: 'CLIENT_HEADER_REQUIRED', message: expect.any(String) },
    })
    expect(response.headers['cache-control']).toBe('no-store')
  })

  it('compara el valor exacto, sin recortar espacios', () => {
    const res = {
      set: vi.fn(),
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    }
    const next = vi.fn()

    createRequireClientHeader()({ get: () => 'web ' }, res, next)

    expect(res.status).toHaveBeenCalledWith(403)
    expect(next).not.toHaveBeenCalled()
  })
})
