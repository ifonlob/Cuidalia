import express from 'express'
import request from 'supertest'
import { expect, it } from 'vitest'

import { setRefreshCookie } from '../src/utils/refreshCookie.js'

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
  const response = await sendCookie((res) => setRefreshCookie(res, 'refresh-ficticio', expiresAt, secure))
  const [header] = response.headers['set-cookie']
  const [value, ...attributes] = header.split('; ')

  expect(value).toBe('refreshToken=refresh-ficticio')
  expect(attributes.sort()).toEqual([...expectedAttributes(secure), `Expires=${expiresAt.toUTCString()}`].sort())
})
