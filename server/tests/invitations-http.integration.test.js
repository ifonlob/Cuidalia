import { randomBytes } from 'node:crypto'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { createApp } from '../src/app.js'
import AuthSession from '../src/models/AuthSession.js'
import User from '../src/models/User.js'
import { createSession } from '../src/services/sessions.js'
import { createPendingUser, createUser } from '../src/services/users.js'
import { issueAccessToken } from '../src/utils/issueAccessToken.js'
import {
  COMPANY_ID,
  OTHER_COMPANY_ID,
  sessionData,
  userData,
} from './helpers/persistence-fixtures.js'
import {
  clearCollections,
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

const ORIGIN = 'https://cuidalia.example'
const jwtConfig = { secret: randomBytes(32) }
const NEW_PASSWORD = 'clave-nueva-larga-15'

let app

beforeAll(async () => {
  await connectTestDatabase('invitations_http')
  await Promise.all([User.syncIndexes(), AuthSession.syncIndexes()])
  app = createApp({
    securityConfig: { publicOrigin: ORIGIN, trustProxy: false },
    jwtConfig,
  })
})

afterAll(disconnectTestDatabase)

beforeEach(async () => {
  await clearCollections(AuthSession, User)
})

async function bearerFor(user) {
  const session = await createSession(sessionData({
    userId: user._id,
    currentRefreshHash: randomBytes(16).toString('hex'),
  }))
  return issueAccessToken(
    { userId: String(user._id), sessionId: String(session._id), expiresAt: session.expiresAt },
    jwtConfig,
  )
}

async function coordinator(companyId = COMPANY_ID, email = 'coordinacion@cuidalia.example') {
  const user = await createUser(userData({ email, role: 'coordinador', companyId }))
  return { user, token: await bearerFor(user) }
}

async function pendingWorker(companyId = COMPANY_ID, email = 'nuevo@cuidalia.example') {
  return createPendingUser({ name: 'Nuevo Demo', email, role: 'cuidador', companyId })
}

function postIssue(token) {
  let req = request(app).post('/api/auth/invitations')
    .set('Origin', ORIGIN)
    .set('X-Cuidalia-Client', 'web')
  if (token) req = req.set('Authorization', `Bearer ${token}`)
  return req
}

function postActivate(body) {
  return request(app).post('/api/auth/activate')
    .set('Origin', ORIGIN)
    .set('X-Cuidalia-Client', 'web')
    .send(body)
}

describe('emisión de invitaciones por HTTP', () => {
  it('emite para una pendiente propia y devuelve la URL con el fragmento', async () => {
    const { token } = await coordinator()
    const pending = await pendingWorker()

    const response = await postIssue(token).send({ userId: String(pending._id) })

    expect(response.status).toBe(200)
    expect(response.headers['cache-control']).toContain('no-store')
    const url = new URL(response.body.activationUrl)
    expect(url.origin + url.pathname).toBe(`${ORIGIN}/activar`)
    expect(url.hash).toContain(`u=${pending._id}`)
    expect(url.hash).toMatch(/t=[A-Za-z0-9_-]{43}/)
    expect(response.body.expiresAt).toEqual(expect.any(String))
    expect(JSON.stringify(response.body)).not.toContain('tokenHash')
  })

  it('exige sesión de coordinación: sin token 401 y con rol cuidador 403', async () => {
    const pending = await pendingWorker()
    const caregiver = await createUser(userData({
      email: 'cuidador@cuidalia.example', role: 'cuidador',
    }))

    expect((await postIssue(null).send({ userId: String(pending._id) })).status).toBe(401)
    const forbidden = await postIssue(await bearerFor(caregiver)).send({ userId: String(pending._id) })
    expect(forbidden.status).toBe(403)
    expect(forbidden.body.error.code).toBe('INSUFFICIENT_ROLE')
  })

  it('responde 404 para otra empresa y 409 para una cuenta activa', async () => {
    const { token } = await coordinator()
    const foreign = await pendingWorker(OTHER_COMPANY_ID, 'ajeno@cuidalia.example')

    const notFound = await postIssue(token).send({ userId: String(foreign._id) })
    expect(notFound.status).toBe(404)
    expect(notFound.body.error.code).toBe('RESOURCE_NOT_FOUND')

    const active = await createUser(userData({ email: 'activa@cuidalia.example' }))
    const conflict = await postIssue(token).send({ userId: String(active._id) })
    expect(conflict.status).toBe(409)
    expect(conflict.body.error.code).toBe('RESOURCE_STATE_CONFLICT')
  })

  it('rechaza cuerpos inesperados y tipos manipulados con 400', async () => {
    const { token } = await coordinator()
    const pending = await pendingWorker()

    const extra = await postIssue(token).send({ userId: String(pending._id), role: 'coordinador' })
    expect(extra.status).toBe(400)
    expect(extra.body.error.code).toBe('VALIDATION_ERROR')

    const operator = await postIssue(token).send({ userId: { $ne: null } })
    expect(operator.status).toBe(400)
  })
})

describe('activación por HTTP', () => {
  async function issuedToken() {
    const { token } = await coordinator()
    const pending = await pendingWorker()
    const issued = await postIssue(token).send({ userId: String(pending._id) })
    const fragment = new URL(issued.body.activationUrl).hash.slice(1)
    const params = new URLSearchParams(fragment)
    return { pending, invitationToken: params.get('t') }
  }

  it('activa con 204 sin cookies y permite iniciar sesión con la contraseña nueva', async () => {
    const { pending, invitationToken } = await issuedToken()

    const response = await postActivate({
      userId: String(pending._id), token: invitationToken, password: NEW_PASSWORD,
    })

    expect(response.status).toBe(204)
    expect(response.headers['set-cookie']).toBeUndefined()

    const login = await request(app).post('/api/auth/login')
      .set('Origin', ORIGIN)
      .set('X-Cuidalia-Client', 'web')
      .send({ email: 'nuevo@cuidalia.example', password: NEW_PASSWORD })
    expect(login.status).toBe(200)
    expect(login.body.user.role).toBe('cuidador')
  })

  it('rechaza la reutilización y el token incorrecto con el mismo código genérico', async () => {
    const { pending, invitationToken } = await issuedToken()
    await postActivate({ userId: String(pending._id), token: invitationToken, password: NEW_PASSWORD })

    const reused = await postActivate({
      userId: String(pending._id), token: invitationToken, password: 'otra-clave-larga-16',
    })
    expect(reused.status).toBe(400)
    expect(reused.body.error.code).toBe('INVITATION_INVALID')

    const second = await pendingWorker(COMPANY_ID, 'segundo@cuidalia.example')
    const wrong = await postActivate({
      userId: String(second._id), token: 'A'.repeat(43), password: NEW_PASSWORD,
    })
    expect(wrong.status).toBe(400)
    expect(wrong.body.error.code).toBe('INVITATION_INVALID')
    expect(wrong.body.error.message).toBe(reused.body.error.message)
  })

  it('valida la contraseña y rechaza campos que fijan rol o empresa', async () => {
    const { pending, invitationToken } = await issuedToken()

    const short = await postActivate({
      userId: String(pending._id), token: invitationToken, password: 'corta',
    })
    expect(short.status).toBe(400)
    expect(short.body.error.code).toBe('VALIDATION_ERROR')

    const smuggled = await postActivate({
      userId: String(pending._id), token: invitationToken, password: NEW_PASSWORD, role: 'coordinador',
    })
    expect(smuggled.status).toBe(400)
    expect(smuggled.body.error.code).toBe('VALIDATION_ERROR')
  })

  it('limita los fallos por destinatario y responde 429 con Retry-After', async () => {
    const { pending } = await issuedToken()
    const wrongToken = 'A'.repeat(43)

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const failure = await postActivate({
        userId: String(pending._id), token: wrongToken, password: NEW_PASSWORD,
      })
      expect(failure.status).toBe(400)
    }

    const limited = await postActivate({
      userId: String(pending._id), token: wrongToken, password: NEW_PASSWORD,
    })
    expect(limited.status).toBe(429)
    expect(limited.headers['retry-after']).toEqual(expect.any(String))
  })

  it('no registra el token ni la contraseña en los errores', async () => {
    const { pending, invitationToken } = await issuedToken()
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      await postActivate({
        userId: String(pending._id), token: 'C'.repeat(43), password: NEW_PASSWORD,
      })
      const logged = errorSpy.mock.calls.map((call) => call.join(' ')).join(' ')
      expect(logged).not.toContain(invitationToken)
      expect(logged).not.toContain(NEW_PASSWORD)
    } finally {
      errorSpy.mockRestore()
    }
  })
})

describe('precedencia de errores y límites (auditoría S4-13)', () => {
  it('sin autenticación y con origen incorrecto responde 401 antes que 403', async () => {
    const response = await request(app).post('/api/auth/invitations')
      .set('Origin', 'https://origen-no-permitido.example')
      .set('X-Cuidalia-Client', 'web')
      .send({ userId: '507f1f77bcf86cd799439012' })

    expect(response.status).toBe(401)
  })

  it('con rol incorrecto y cuerpo inválido responde 403 antes que 400', async () => {
    const caregiver = await createUser(userData({
      email: 'cuidador@cuidalia.example', role: 'cuidador',
    }))

    const response = await postIssue(await bearerFor(caregiver)).send({ userId: { $ne: null } })

    expect(response.status).toBe(403)
  })

  it('registra los fallos también para destinatarios inexistentes y limita al undécimo', async () => {
    const ghostId = '507f1f77bcf86cd799439099'

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const failure = await postActivate({
        userId: ghostId, token: 'A'.repeat(43), password: NEW_PASSWORD,
      })
      expect(failure.status).toBe(400)
    }

    const limited = await postActivate({
      userId: ghostId, token: 'A'.repeat(43), password: NEW_PASSWORD,
    })
    expect(limited.status).toBe(429)
  })

  it('responde 503 ante un fallo de infraestructura sin filtrar detalles', async () => {
    const { pending } = { pending: await pendingWorker(COMPANY_ID, 'infra@cuidalia.example') }
    const database = 'cuidalia_test_136_invitations_http'
    const base = (process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017').replace(/\/+$/, '')

    const { disconnectDB } = await import('../src/config/db.js')
    await disconnectDB()
    try {
      const response = await postActivate({
        userId: String(pending._id), token: 'A'.repeat(43), password: NEW_PASSWORD,
      })
      expect(response.status).toBe(503)
      expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE')
      expect(JSON.stringify(response.body)).not.toContain('Mongo')
    } finally {
      const { connectDB } = await import('../src/config/db.js')
      await connectDB(`${base}/${database}`)
    }
  }, 20000)
})
