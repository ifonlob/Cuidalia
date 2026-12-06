import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'

import { createValidateOrigin, requireAllowedOrigin } from '../src/middlewares/requireAllowedOrigin.js'

describe('createValidateOrigin', () => {
  const validateOrigin = createValidateOrigin('https://cuidalia.example')

  it('acepta el origen configurado', () => {
    expect(validateOrigin('https://cuidalia.example')).toBe(true)
    expect(validateOrigin('https://cuidalia.example/')).toBe(true)
  })

  it.each([
    undefined,
    null,
    '',
    'null',
    'https://cuidalia.example.evil.com',
    'https://evilcuidalia.example',
    'http://cuidalia.example',
    'https://cuidalia.example:444',
    'https://evil.example',
    'https://cuidalia.example https://evil.example',
  ])('rechaza %p', (origin) => {
    expect(validateOrigin(origin)).toBe(false)
  })

  it('rechaza un origen configurado inválido', () => {
    expect(() => createValidateOrigin('cuidalia.example')).toThrow()
    expect(() => createValidateOrigin('https://cuidalia.example/path')).toThrow()
  })
})

describe('requireAllowedOrigin', () => {
  it('deja pasar el origen correcto y añade no-store', async () => {
    const app = express()
    app.get('/protegido', requireAllowedOrigin(createValidateOrigin('https://cuidalia.example')), (_req, res) => {
      res.json({ ok: true })
    })

    const response = await request(app).get('/protegido').set('Origin', 'https://cuidalia.example')

    expect(response.status).toBe(200)
    expect(response.headers['cache-control']).toBe('no-store')
  })

  it('rechaza el origen ausente o incorrecto con 403', async () => {
    const app = express()
    app.get('/protegido', requireAllowedOrigin(createValidateOrigin('https://cuidalia.example')), (_req, res) => {
      res.json({ ok: true })
    })

    for (const origin of [undefined, 'null', 'https://cuidalia.example.evil.com']) {
      const req = request(app).get('/protegido')
      if (origin !== undefined) req.set('Origin', origin)
      const response = await req

      expect(response.status).toBe(403)
      expect(response.body).toEqual({
        error: { code: 'ORIGIN_NOT_ALLOWED', message: expect.any(String) },
      })
      expect(response.headers['cache-control']).toBe('no-store')
    }
  })
})
