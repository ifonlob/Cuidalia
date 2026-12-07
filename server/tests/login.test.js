import { createHash, randomBytes } from 'node:crypto'
import bcrypt from 'bcrypt'
import express from 'express'
import jwt from 'jsonwebtoken'
import { mongo, Types } from 'mongoose'
import request from 'supertest'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'

import app from '../src/app.js'
import { createValidateOrigin } from '../src/middlewares/requireAllowedOrigin.js'
import { createAuthRouter } from '../src/routes/auth.js'
import { verifyAccessToken } from '../src/utils/verifyAccessToken.js'

const config = { secret: randomBytes(32) }
const email = 'cuidador@cuidalia.example'
const password = '  Clavé de prueba  '
const userId = new Types.ObjectId()
const companyId = new Types.ObjectId()
const sessionId = new Types.ObjectId()
const privateDetail = 'detalle-privado-de-prueba'
let passwordHash

beforeAll(async () => { passwordHash = await bcrypt.hash(password, 12) })
afterEach(() => vi.restoreAllMocks())

function setup({ role = 'cuidador', secure = false } = {}) {
  const user = { _id: userId, companyId, email, passwordHash, role, name: 'Usuario de prueba', isActive: true }
  const findUserForLogin = vi.fn().mockResolvedValue(user)
  const createSession = vi.fn(async (data) => ({ ...data, _id: sessionId }))
  const testApp = express()
  const origin = 'https://cuidalia.example'
  testApp.use('/api/auth', createAuthRouter({ config, findUserForLogin, createSession, secure, validateOrigin: createValidateOrigin(origin) }))
  const post = () => request(testApp).post('/api/auth/login').set('Origin', origin).set('X-Cuidalia-Client', 'web')
  return { post, user, findUserForLogin, createSession }
}

function expectError(response, status, code) {
  expect(response.status).toBe(status)
  expect(response.body).toEqual({ error: { code, message: expect.any(String) } })
  expect(response.headers['cache-control']).toBe('no-store')
  expect(response.headers['set-cookie']).toBeUndefined()
  expect(response.text).not.toContain(privateDetail)
}

it.each([['coordinador', true], ['cuidador', false]])('entrega solo las credenciales públicas para %s', async (role, secure) => {
  const { post, findUserForLogin, createSession } = setup({ role, secure })
  const response = await post().send({ email: ` ${email.toUpperCase()} `, password })
  expect(response.status).toBe(200)
  expect(response.headers['cache-control']).toBe('no-store')
  expect(response.body).toEqual({
    accessToken: expect.any(String), csrfToken: expect.any(String), sessionId: String(sessionId),
    user: { id: String(userId), companyId: String(companyId), email, name: 'Usuario de prueba', role },
  })
  expect(verifyAccessToken(response.body.accessToken, config)).toMatchObject({ sub: String(userId), sid: String(sessionId) })
  expect(findUserForLogin).toHaveBeenCalledExactlyOnceWith(email)
  const [{ expiresAt, currentRefreshHash, csrfToken }] = createSession.mock.calls[0]
  expect(csrfToken).toBe(response.body.csrfToken)
  const [cookie] = response.headers['set-cookie']
  const [value, ...attributes] = cookie.split('; ')
  const refresh = value.match(/^refreshToken=([\w-]{43})$/)?.[1]
  expect(refresh).toBeDefined()
  expect(createHash('sha256').update(refresh).digest('hex')).toBe(currentRefreshHash)
  expect(response.text).not.toContain(refresh)
  expect(attributes).toEqual(expect.arrayContaining(['Path=/api/auth', 'HttpOnly', 'SameSite=Lax', `Expires=${expiresAt.toUTCString()}`]))
  expect(attributes.includes('Secure')).toBe(secure)
  expect(attributes.some((attribute) => /^Domain=/i.test(attribute))).toBe(false)
})

it('responde de forma idéntica a contraseña incorrecta, cuenta ausente e inactiva', async () => {
  const { post, user, findUserForLogin, createSession } = setup()
  const wrong = await post().send({ email, password: password.trim() })
  findUserForLogin.mockResolvedValueOnce(null).mockResolvedValueOnce({ ...user, isActive: false })
  const missing = await post().send({ email, password })
  const inactive = await post().send({ email, password })
  for (const response of [wrong, missing, inactive]) {
    expectError(response, 401, 'INVALID_CREDENTIALS')
    expect(response.body).toEqual(wrong.body)
  }
  expect(createSession).not.toHaveBeenCalled()
})

it('rechaza JSON mal formado, cuerpos no JSON, exceso de tamaño y campos no admitidos antes de consultar', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const { post, findUserForLogin, createSession } = setup()
  for (const send of [
    () => post().type('application/json').send(`{"password":"${privateDetail}`),
    () => post().type('text').send(privateDetail),
    () => post().send({ email, password, extra: privateDetail }),
    () => post().send({ email, password: privateDetail.repeat(1000) }),
  ]) expectError(await send(), 400, 'VALIDATION_ERROR')
  expect(findUserForLogin).not.toHaveBeenCalled()
  expect(createSession).not.toHaveBeenCalled()
  expect(log).not.toHaveBeenCalled()
})

it.each([
  ['findUserForLogin', new mongo.MongoNetworkError(privateDetail), 503, 'SERVICE_UNAVAILABLE'],
  ['createSession', new mongo.MongoNetworkError(privateDetail), 503, 'SERVICE_UNAVAILABLE'],
  ['findUserForLogin', Object.assign(new Error(privateDetail), { status: 401 }), 500, 'INTERNAL_ERROR'],
  ['createSession', Object.assign(new Error(privateDetail), { code: 11000 }), 500, 'INTERNAL_ERROR'],
])('sanea una excepción de %s y no entrega credenciales', async (operation, error, status, code) => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const fixture = setup()
  fixture[operation].mockRejectedValueOnce(error)
  expectError(await fixture.post().send({ email, password }), status, code)
  if (operation === 'findUserForLogin') expect(fixture.createSession).not.toHaveBeenCalled()
  expect(log).not.toHaveBeenCalled()
})

it('no envía cookie ni credenciales si falla la firma tras crear la sesión', async () => {
  const { post, createSession } = setup()
  vi.spyOn(jwt, 'sign').mockImplementationOnce(() => { throw new Error(privateDetail) })
  expectError(await post().send({ email, password }), 500, 'INTERNAL_ERROR')
  expect(createSession).toHaveBeenCalledTimes(1)
})

it('no monta el login si la aplicación no recibe configuración de arranque', async () => {
  expect((await request(app).post('/api/auth/login').send({ email, password })).status).toBe(404)
})
