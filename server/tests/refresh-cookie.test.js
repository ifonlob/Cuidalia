import express from 'express'
import request from 'supertest'
import { expect, it, vi } from 'vitest'

import * as refreshCookie from '../src/utils/refreshCookie.js'

const expiresAt = new Date('2030-01-02T03:04:05.987Z')

function sendCookie(write) {
  const app = express()
  app.post('/api/auth/test-cookie', (_req, res) => {
    write(res)
    res.sendStatus(204)
  })
  return request(app).post('/api/auth/test-cookie').expect(204)
}

function expectedAttributes(secure) {
  return ['Path=/api/auth', 'HttpOnly', 'SameSite=Lax', ...(secure ? ['Secure'] : [])]
}

it.each([true, false])('establece la cookie dentro del vencimiento de sesión (Secure: %s)', async (secure) => {
  const response = await sendCookie((res) => refreshCookie.setRefreshCookie(res, 'refresh-ficticio', expiresAt, secure))
  const [header] = response.headers['set-cookie']
  const [value, ...attributes] = header.split('; ')

  expect(value).toBe('refreshToken=refresh-ficticio')
  expect(attributes.sort()).toEqual([...expectedAttributes(secure), `Expires=${expiresAt.toUTCString()}`].sort())
})

it.each([true, false])('borra la cookie con el mismo alcance y una fecha vencida (Secure: %s)', async (secure) => {
  expect(refreshCookie.clearRefreshCookie).toBeTypeOf('function')
  const response = await sendCookie((res) => refreshCookie.clearRefreshCookie(res, secure))
  const [header] = response.headers['set-cookie']
  const [value, ...attributes] = header.split('; ')

  expect(value).toBe('refreshToken=')
  expect(attributes.sort()).toEqual([...expectedAttributes(secure), `Expires=${new Date(1).toUTCString()}`].sort())
})

it('usa Secure por defecto al establecer y borrar en producción', async () => {
  vi.stubEnv('NODE_ENV', 'production')
  try {
    const set = await sendCookie((res) => refreshCookie.setRefreshCookie(res, 'refresh-ficticio', expiresAt))
    expect(set.headers['set-cookie'][0].split('; ')).toContain('Secure')
    const clear = await sendCookie((res) => refreshCookie.clearRefreshCookie(res))
    expect(clear.headers['set-cookie'][0].split('; ')).toContain('Secure')
  } finally {
    vi.unstubAllEnvs()
  }
})
