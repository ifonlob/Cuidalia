import { createHash } from 'node:crypto'
import express from 'express'
import { mongo, Types } from 'mongoose'
import request from 'supertest'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import app from '../src/app.js'
import { errorHandler } from '../src/middlewares/errorHandler.js'
import { createLogoutRouter } from '../src/routes/logout.js'

const now = 1_800_000_000_000
const id = new Types.ObjectId()
const refresh = Buffer.alloc(32, 7).toString('base64url')
const hash = createHash('sha256').update(refresh).digest('hex')
const secretDetail = 'detalle-privado-ficticio'
const session = { _id: id, expiresAt: new Date(now + 1000), revokedAt: null, csrfToken: 'csrf-ficticio' }
beforeEach(() => vi.spyOn(Date, 'now').mockReturnValue(now))
afterEach(() => vi.restoreAllMocks())

function setup() {
  const deps = {
    findSessionByRefreshHash: vi.fn().mockResolvedValue({ ...session, match: 'current' }),
    revokeSession: vi.fn().mockResolvedValue({ status: 'revoked', sessionId: id }),
    validateCsrf: vi.fn().mockResolvedValue(true),
    validateOrigin: vi.fn().mockResolvedValue(true),
    secure: true,
  }
  const testApp = express()
  testApp.use('/api/auth', createLogoutRouter(deps))
  testApp.use(errorHandler)
  const post = () => request(testApp).post('/api/auth/logout')
    .set('Origin', 'https://cuidalia.example').set('Cookie', `refreshToken=${refresh}`)
    .set('X-CSRF-Token', 'csrf-ficticio')
  return { ...deps, testApp, post }
}

function expectError(response, status, code) {
  expect(response.status).toBe(status)
  expect(response.body).toEqual({ error: { code, message: expect.any(String) } })
  expect(response.headers['cache-control']).toBe('no-store')
  expect(response.headers['set-cookie']).toBeUndefined()
  expect(response.text).not.toContain(secretDetail)
  expect(response.text).not.toContain(String(id))
}

function expectDone(response) {
  expect(response.status).toBe(204)
  expect(response.text).toBe('')
  expect(response.headers['cache-control']).toBe('no-store')
  const [cookie] = response.headers['set-cookie']
  expect(cookie.split('; ').sort()).toEqual([
    'refreshToken=', 'Path=/api/auth', 'HttpOnly', 'SameSite=Lax', 'Secure', `Expires=${new Date(1).toUTCString()}`,
  ].sort())
}

it.each(['current', 'consumed'])('revoca con refresh %s sin requerir bearer y solo entonces elimina la cookie', async (match) => {
  const fixture = setup()
  fixture.findSessionByRefreshHash.mockResolvedValue({ ...session, match })
  fixture.revokeSession.mockImplementationOnce(async () => {
    expect(fixture.validateOrigin).toHaveBeenCalledExactlyOnceWith('https://cuidalia.example')
    expect(fixture.validateCsrf).toHaveBeenCalledExactlyOnceWith('csrf-ficticio', session.csrfToken)
    return { status: 'revoked', sessionId: id }
  })
  expectDone(await fixture.post().send({ sessionId: String(id) }))
  expect(fixture.findSessionByRefreshHash).toHaveBeenCalledExactlyOnceWith(hash, { includeCsrf: true })
  expect(fixture.revokeSession).toHaveBeenCalledExactlyOnceWith(id, 'logout')
})

it('sin cookie no consulta ni exige CSRF y elimina la cookie', async () => {
  const fixture = setup()
  const response = await request(fixture.testApp).post('/api/auth/logout')
    .set('Origin', 'https://cuidalia.example').send({ sessionId: String(id) })
  expectDone(response)
  expect(fixture.findSessionByRefreshHash).not.toHaveBeenCalled()
  expect(fixture.validateCsrf).not.toHaveBeenCalled()
  expect(fixture.revokeSession).not.toHaveBeenCalled()
})

it.each([
  null,
  { ...session, expiresAt: new Date(now), match: 'consumed' },
  { ...session, revokedAt: new Date(now - 1), match: 'current' },
])('huella desconocida o sesión no activa permite el cierre idempotente', async (record) => {
  const fixture = setup()
  fixture.findSessionByRefreshHash.mockResolvedValue(record)
  expectDone(await fixture.post().send({ sessionId: String(id) }))
  expect(fixture.validateCsrf).not.toHaveBeenCalled()
  expect(fixture.revokeSession).not.toHaveBeenCalled()
})

it('mismatch precede a CSRF incluso con access caducado o mal formado', async () => {
  const fixture = setup()
  fixture.validateCsrf.mockResolvedValue(false)
  const response = await fixture.post().set('Authorization', 'Bearer caducado-ficticio')
    .send({ sessionId: String(new Types.ObjectId()) })
  expectError(response, 409, 'SESSION_MISMATCH')
  expect(fixture.validateCsrf).not.toHaveBeenCalled()
  expect(fixture.revokeSession).not.toHaveBeenCalled()
})

it('CSRF incorrecto no revoca ni elimina la cookie', async () => {
  const fixture = setup()
  fixture.validateCsrf.mockResolvedValue(false)
  expectError(await fixture.post().send({ sessionId: String(id) }), 403, 'CSRF_INVALID')
  expect(fixture.revokeSession).not.toHaveBeenCalled()
})

it('origen rechazado precede a persistencia y CSRF', async () => {
  const fixture = setup()
  fixture.validateOrigin.mockResolvedValue(false)
  expectError(await fixture.post().send({ sessionId: String(id) }), 403, 'ORIGIN_NOT_ALLOWED')
  expect(fixture.findSessionByRefreshHash).not.toHaveBeenCalled()
  expect(fixture.validateCsrf).not.toHaveBeenCalled()
})

it('rechaza cuerpo inválido, JSON mal formado o no JSON antes de consultar', async () => {
  const fixture = setup()
  for (const send of [
    () => fixture.post().send({ sessionId: 'inválido' }),
    () => fixture.post().send({ sessionId: String(id), extra: secretDetail }),
    () => fixture.post().type('text').send(secretDetail),
    () => fixture.post().type('application/json').send(`{"sessionId":"${secretDetail}`),
  ]) expectError(await send(), 400, 'VALIDATION_ERROR')
  expect(fixture.findSessionByRefreshHash).not.toHaveBeenCalled()
  expect(fixture.revokeSession).not.toHaveBeenCalled()
})

it.each([
  ['findSessionByRefreshHash', new mongo.MongoNetworkError(secretDetail), 503, 'SERVICE_UNAVAILABLE'],
  ['revokeSession', new mongo.MongoNetworkError(secretDetail), 503, 'SERVICE_UNAVAILABLE'],
  ['findSessionByRefreshHash', Object.assign(new Error(secretDetail), { status: 401 }), 500, 'INTERNAL_ERROR'],
  ['revokeSession', new Error(secretDetail), 500, 'INTERNAL_ERROR'],
])('un fallo de %s no es ausencia de sesión ni éxito', async (operation, error, status, code) => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const fixture = setup()
  fixture[operation].mockRejectedValue(error)
  expectError(await fixture.post().send({ sessionId: String(id) }), status, code)
  if (status === 500) expect(log).toHaveBeenCalledExactlyOnceWith('Error interno al procesar una petición.')
  else expect(log).not.toHaveBeenCalled()
})

it('no borra la cookie si no puede confirmar una revocación concurrente', async () => {
  const fixture = setup()
  fixture.revokeSession.mockResolvedValue({ status: 'not_revoked', reason: 'condition_not_met' })
  vi.spyOn(console, 'error').mockImplementation(() => {})
  expectError(await fixture.post().send({ sessionId: String(id) }), 500, 'INTERNAL_ERROR')
  expect(fixture.findSessionByRefreshHash).toHaveBeenCalledTimes(2)
})

it('no supone éxito si falla la lectura tras una revocación no aplicada', async () => {
  const fixture = setup()
  fixture.revokeSession.mockResolvedValue({ status: 'not_revoked', reason: 'already_revoked' })
  fixture.findSessionByRefreshHash.mockResolvedValueOnce({ ...session, match: 'current' })
    .mockRejectedValueOnce(new mongo.MongoNetworkError(secretDetail))
  expectError(await fixture.post().send({ sessionId: String(id) }), 503, 'SERVICE_UNAVAILABLE')
})

it('logout repetido confirma estado no activo sin otra revocación', async () => {
  const fixture = setup()
  fixture.revokeSession.mockImplementationOnce(async () => {
    fixture.findSessionByRefreshHash.mockResolvedValue({ ...session, revokedAt: new Date(now), match: 'consumed' })
    return { status: 'revoked', sessionId: id }
  })
  expectDone(await fixture.post().send({ sessionId: String(id) }))
  expectDone(await fixture.post().send({ sessionId: String(id) }))
  expect(fixture.revokeSession).toHaveBeenCalledTimes(1)
})

it('no permite construir el router sin los controles y operaciones reales', () => {
  expect(() => createLogoutRouter({})).toThrow(TypeError)
})

it('no monta el logout en la aplicación sin configuración de arranque', async () => {
  expect((await request(app).post('/api/auth/logout').send({ sessionId: String(id) })).status).toBe(404)
})
