import { randomBytes } from 'node:crypto'
import { mongo } from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { createApp } from '../src/app.js'
import AssistedPerson from '../src/models/AssistedPerson.js'
import AuthSession from '../src/models/AuthSession.js'
import User from '../src/models/User.js'
import Visit from '../src/models/Visit.js'
import { createSession } from '../src/services/sessions.js'
import { generateCsrfToken } from '../src/utils/csrfToken.js'
import { generateRefreshToken, hashRefreshToken } from '../src/utils/refreshToken.js'
import { createVisit } from '../src/services/visits.js'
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

let app
let counter = 0

beforeAll(async () => {
  await connectTestDatabase('workers_http')
  await Promise.all([User.syncIndexes(), AuthSession.syncIndexes()])
  app = createApp({
    securityConfig: { publicOrigin: ORIGIN, trustProxy: false },
    jwtConfig,
  })
})

afterAll(disconnectTestDatabase)

beforeEach(async () => {
  await clearCollections(AuthSession, User, Visit, AssistedPerson)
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

function uniqueEmail(prefix) {
  counter += 1
  return `${prefix}${counter}@cuidalia.example`
}

async function coordinator(companyId = COMPANY_ID) {
  const user = await createUser(userData({
    email: uniqueEmail('coordinacion'), role: 'coordinador', companyId,
  }))
  return { user, token: await bearerFor(user) }
}

async function activeWorker(name, companyId = COMPANY_ID) {
  return createUser(userData({ name, email: uniqueEmail('activa'), companyId }))
}

async function pendingWorker(name, companyId = COMPANY_ID) {
  return createPendingUser({
    name, email: uniqueEmail('pendiente'), role: 'cuidador', companyId,
  })
}

async function invitedWorker(name, { expired = false, companyId = COMPANY_ID } = {}) {
  const pending = await pendingWorker(name, companyId)
  const expiresAt = new Date(Date.now() + (expired ? -60_000 : 3_600_000))
  await User.updateOne(
    { _id: pending._id },
    { $set: { activation: { state: 'pending', tokenHash: 'a'.repeat(64), expiresAt } } },
  )
  return { ...pending, activation: { state: 'pending', tokenHash: 'a'.repeat(64), expiresAt } }
}

async function deactivatedWorker(name, companyId = COMPANY_ID) {
  return createUser(userData({
    name, email: uniqueEmail('desactivada'), companyId, isActive: false,
  }))
}

function getWorkers(token, query = '') {
  let req = request(app).get(`/api/workers${query}`)
  if (token) req = req.set('Authorization', `Bearer ${token}`)
  return req
}

function getWorker(token, id) {
  let req = request(app).get(`/api/workers/${id}`)
  if (token) req = req.set('Authorization', `Bearer ${token}`)
  return req
}

describe('listado y detalle de trabajadores (#222 incremento 1)', () => {
  it('exige sesión de coordinación: sin token 401 y con rol cuidador 403', async () => {
    expect((await getWorkers(null)).status).toBe(401)

    const caregiver = await activeWorker('Cuidador Demo')
    const forbidden = await getWorkers(await bearerFor(caregiver))
    expect(forbidden.status).toBe(403)
    expect(forbidden.body.error.code).toBe('INSUFFICIENT_ROLE')
  })

  it('rechaza la paginación y los filtros inválidos con 400 antes de consultar', async () => {
    const { token } = await coordinator()

    for (const query of ['?limit=0', '?limit=101', '?limit=abc', '?offset=-1', '?offset=1.5', '?includeDeactivated=si']) {
      const response = await getWorkers(token, query)
      expect(response.status, query).toBe(400)
      expect(response.body.error.code).toBe('VALIDATION_ERROR')
    }

    const longQ = await getWorkers(token, `?q=${'a'.repeat(101)}`)
    expect(longQ.status).toBe(400)
  })

  it('lista activas, pendientes e invitadas de su empresa, sin desactivadas ni ajenas', async () => {
    const { token } = await coordinator()
    const active = await activeWorker('Bruno Activa')
    const pending = await pendingWorker('Ana Pendiente')
    const invited = await invitedWorker('Carla Invitada')
    await deactivatedWorker('Dario Desactivado')
    await activeWorker('Elena Ajena', OTHER_COMPANY_ID)

    const response = await getWorkers(token)

    expect(response.status).toBe(200)
    expect(response.body.total).toBe(3)
    expect(response.body.workers.map((worker) => worker._id)).toEqual([
      String(pending._id), String(active._id), String(invited._id),
    ])
  })

  it('incluye las desactivadas solo con el filtro explícito', async () => {
    const { token } = await coordinator()
    await deactivatedWorker('Dario Desactivado')
    await activeWorker('Ana Activa')

    const included = await getWorkers(token, '?includeDeactivated=true')

    expect(included.status).toBe(200)
    expect(included.body.total).toBe(2)
    const deactivated = included.body.workers.find((worker) => worker.name === 'Dario Desactivado')
    expect(deactivated.accountState).toBe('deactivated')
    expect(deactivated.assignable).toBe(false)
  })

  it('ordena por nombre e ID y pagina sobre el total previo', async () => {
    const { token } = await coordinator()
    const firstAna = await activeWorker('Ana')
    const secondAna = await activeWorker('Ana')
    await activeWorker('Bruno')

    const page = await getWorkers(token, '?limit=2&offset=1')

    expect(page.status).toBe(200)
    expect(page.body.total).toBe(3)
    expect(page.body.workers).toHaveLength(2)
    expect(page.body.workers[0]._id).toBe(String(secondAna._id))
    expect(new Set([String(firstAna._id), String(secondAna._id)]).size).toBe(2)
  })

  it('busca por nombre o email con el texto escapado y acotado', async () => {
    const { token } = await coordinator()
    await activeWorker('Ana.B Punto')
    await activeWorker('AnaxB SinPunto')
    const byEmail = await activeWorker('Carla Correo')

    const escaped = await getWorkers(token, '?q=ana.b')
    expect(escaped.body.workers.map((worker) => worker.name)).toEqual(['Ana.B Punto'])

    const byMail = await getWorkers(token, `?q=${encodeURIComponent(byEmail.email)}`)
    expect(byMail.body.workers.map((worker) => worker._id)).toEqual([String(byEmail._id)])
  })

  it('proyecta los estados derivados en servidor sin secretos', async () => {
    const { token } = await coordinator()
    const active = await activeWorker('Activa')
    const pending = await pendingWorker('Pendiente')
    const invited = await invitedWorker('Invitada')
    const expired = await invitedWorker('Invitada Caducada', { expired: true })

    const response = await getWorkers(token)
    const byId = new Map(response.body.workers.map((worker) => [worker._id, worker]))

    expect(byId.get(String(active._id))).toMatchObject({
      accountState: 'active', assignable: true,
      invitation: { status: 'none', expiresAt: null },
    })
    expect(byId.get(String(pending._id))).toMatchObject({
      accountState: 'pending', assignable: false,
      invitation: { status: 'none', expiresAt: null },
    })
    expect(byId.get(String(invited._id))).toMatchObject({
      accountState: 'invited', assignable: false,
    })
    expect(byId.get(String(invited._id)).invitation.status).toBe('pending')
    expect(byId.get(String(invited._id)).invitation.expiresAt).toEqual(expect.any(String))
    expect(byId.get(String(expired._id)).invitation.status).toBe('expired')

    const serialized = JSON.stringify(response.body)
    expect(serialized).not.toContain('passwordHash')
    expect(serialized).not.toContain('tokenHash')
  })

  it('devuelve el detalle propio, incluida una desactivada en solo lectura', async () => {
    const { token } = await coordinator()
    const deactivated = await deactivatedWorker('Detalle Desactivado')

    const response = await getWorker(token, String(deactivated._id))

    expect(response.status).toBe(200)
    expect(response.body.worker).toMatchObject({
      _id: String(deactivated._id),
      accountState: 'deactivated',
      assignable: false,
    })
  })

  it('responde el mismo 404 para un trabajador ajeno y para uno inexistente', async () => {
    const { token } = await coordinator()
    const foreign = await activeWorker('Ajena', OTHER_COMPANY_ID)

    const foreignResponse = await getWorker(token, String(foreign._id))
    const missingResponse = await getWorker(token, '507f1f77bcf86cd799439099')

    expect(foreignResponse.status).toBe(404)
    expect(missingResponse.status).toBe(404)
    expect(missingResponse.body).toEqual(foreignResponse.body)
    expect(foreignResponse.body.error.code).toBe('RESOURCE_NOT_FOUND')
  })
})

function postWorker(token, body) {
  let req = request(app).post('/api/workers').set('Content-Type', 'application/json')
  if (token) req = req.set('Authorization', `Bearer ${token}`)
  return req.send(body)
}

describe('alta de trabajadores (#222 incremento 2)', () => {
  it('exige coordinador: sin token 401 y con rol cuidador 403', async () => {
    const body = { name: 'Nueva Demo', email: uniqueEmail('alta') }
    expect((await postWorker(null, body)).status).toBe(401)

    const caregiver = await activeWorker('Cuidador Demo')
    const forbidden = await postWorker(await bearerFor(caregiver), body)
    expect(forbidden.status).toBe(403)
  })

  it('crea una cuenta pendiente con rol y empresa fijados por el servidor', async () => {
    const { token } = await coordinator()
    const email = uniqueEmail('alta')

    const response = await postWorker(token, { name: '  Nueva Demo  ', email })

    expect(response.status).toBe(201)
    expect(response.body.worker).toMatchObject({
      name: 'Nueva Demo',
      email,
      role: 'cuidador',
      companyId: String(COMPANY_ID),
      accountState: 'pending',
      assignable: false,
      invitation: { status: 'none', expiresAt: null },
    })
    expect(JSON.stringify(response.body)).not.toContain('passwordHash')
    expect(JSON.stringify(response.body)).not.toContain('tokenHash')

    const stored = await User.findById(response.body.worker._id)
      .select('_id +passwordHash')
      .lean()
    expect(stored.passwordHash).toBeUndefined()
  })

  it('responde 409 sin duplicar cuando el email global ya existe', async () => {
    const { token } = await coordinator()
    const existing = await activeWorker('Ya Existe')
    const before = await User.countDocuments({ email: existing.email })

    const response = await postWorker(token, { name: 'Duplicada', email: existing.email })

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('RESOURCE_STATE_CONFLICT')
    expect(await User.countDocuments({ email: existing.email })).toBe(before)
  })

  it('rechaza campos del servidor, tipos manipulados y datos incompletos con 400', async () => {
    const { token } = await coordinator()
    const email = uniqueEmail('alta')

    for (const body of [
      { name: 'Nueva', email, role: 'coordinador' },
      { name: 'Nueva', email, companyId: String(OTHER_COMPANY_ID) },
      { name: 'Nueva', email: { $ne: null } },
      { name: '   ', email },
      { email },
      { name: 'Nueva' },
      { name: 'Nueva', email: 'no-es-un-email' },
    ]) {
      const response = await postWorker(token, body)
      expect(response.status, JSON.stringify(body)).toBe(400)
      expect(response.body.error.code).toBe('VALIDATION_ERROR')
    }
  })
})

function patchWorker(token, id, body) {
  let req = request(app).patch(`/api/workers/${id}`).set('Content-Type', 'application/json')
  if (token) req = req.set('Authorization', `Bearer ${token}`)
  return req.send(body)
}

describe('edición de trabajadores (#222 incremento 3)', () => {
  it('exige coordinador: sin token 401 y con rol cuidador 403', async () => {
    const worker = await activeWorker('Editable')
    expect((await patchWorker(null, String(worker._id), { name: 'Nuevo' })).status).toBe(401)

    const caregiver = await activeWorker('Cuidador Demo')
    const forbidden = await patchWorker(await bearerFor(caregiver), String(worker._id), { name: 'Nuevo' })
    expect(forbidden.status).toBe(403)
  })

  it('edita solo el nombre de una activa y de una pendiente, sin tocar el resto', async () => {
    const { token } = await coordinator()
    const active = await activeWorker('Nombre Viejo')
    const pending = await pendingWorker('Pendiente Vieja')

    const renamedActive = await patchWorker(token, String(active._id), { name: '  Nombre Nuevo  ' })
    expect(renamedActive.status).toBe(200)
    expect(renamedActive.body.worker).toMatchObject({
      _id: String(active._id), name: 'Nombre Nuevo', email: active.email,
      role: 'cuidador', companyId: String(COMPANY_ID), accountState: 'active',
    })

    const renamedPending = await patchWorker(token, String(pending._id), { name: 'Pendiente Nueva' })
    expect(renamedPending.status).toBe(200)
    expect(renamedPending.body.worker.accountState).toBe('pending')
  })

  it('rechaza cualquier campo distinto de name con 400', async () => {
    const { token } = await coordinator()
    const worker = await activeWorker('Editable')

    for (const body of [
      { name: 'Nuevo', email: 'otro@cuidalia.example' },
      { name: 'Nuevo', role: 'coordinador' },
      { name: 'Nuevo', companyId: String(OTHER_COMPANY_ID) },
      { name: 'Nuevo', isActive: false },
      { name: 123 },
      { name: '   ' },
      {},
    ]) {
      const response = await patchWorker(token, String(worker._id), body)
      expect(response.status, JSON.stringify(body)).toBe(400)
    }
  })

  it('no edita una desactivada: 409 y el nombre guardado no cambia', async () => {
    const { token } = await coordinator()
    const deactivated = await deactivatedWorker('Bloqueada')

    const response = await patchWorker(token, String(deactivated._id), { name: 'Nuevo' })

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('RESOURCE_STATE_CONFLICT')
    const stored = await User.findById(deactivated._id).lean()
    expect(stored.name).toBe('Bloqueada')
  })

  it('responde el mismo 404 para ajena e inexistente con un cuerpo válido', async () => {
    const { token } = await coordinator()
    const foreign = await activeWorker('Ajena', OTHER_COMPANY_ID)

    const foreignResponse = await patchWorker(token, String(foreign._id), { name: 'Nuevo' })
    const missingResponse = await patchWorker(token, '507f1f77bcf86cd799439099', { name: 'Nuevo' })

    expect(foreignResponse.status).toBe(404)
    expect(missingResponse.body).toEqual(foreignResponse.body)
  })
})

function postDeactivate(token, id) {
  let req = request(app).post(`/api/workers/${id}/deactivate`)
  if (token) req = req.set('Authorization', `Bearer ${token}`)
  return req
}

async function futureVisitFor(worker, { startAt = new Date(Date.now() + 86_400_000) } = {}) {
  const person = await AssistedPerson.create({
    name: 'María Ejemplo', companyId: COMPANY_ID,
  })
  return Visit.create({
    companyId: COMPANY_ID,
    assistedPersonId: person._id,
    caregiverId: worker._id,
    startAt,
    endAt: new Date(startAt.getTime() + 3_600_000),
    status: 'scheduled',
  })
}

describe('desactivación y revocación (#222 incremento 4)', () => {
  it('exige coordinador: sin token 401 y con rol cuidador 403', async () => {
    const worker = await activeWorker('Desactivable')
    expect((await postDeactivate(null, String(worker._id))).status).toBe(401)

    const caregiverToken = await bearerFor(worker)
    expect((await postDeactivate(caregiverToken, String(worker._id))).status).toBe(403)
  })

  it('bloquea con el detalle acotado cuando quedan visitas sin resolver, sin mutar nada', async () => {
    const { token } = await coordinator()
    const worker = await activeWorker('Con Visitas')
    const session = await createSession(sessionData({
      userId: worker._id, currentRefreshHash: randomBytes(16).toString('hex'),
    }))
    const visit = await futureVisitFor(worker)

    const response = await postDeactivate(token, String(worker._id))

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('RESOURCE_STATE_CONFLICT')
    expect(response.body.error.totalBlockedVisits).toBe(1)
    expect(response.body.error.details).toHaveLength(1)
    expect(response.body.error.details[0]).toMatchObject({
      visitId: String(visit._id),
      assistedPersonName: 'María Ejemplo',
    })
    const stored = await User.findById(worker._id).lean()
    expect(stored.isActive).toBe(true)
    const storedSession = await AuthSession.findById(session._id).lean()
    expect(storedSession.revokedAt).toBeNull()
  })

  it('desactiva sin visitas futuras, revoca todas las sesiones y su token deja de servir', async () => {
    const { token } = await coordinator()
    const worker = await activeWorker('Sin Visitas')
    const workerToken = await bearerFor(worker)
    const secondSession = await createSession(sessionData({
      userId: worker._id, currentRefreshHash: randomBytes(16).toString('hex'),
    }))

    const response = await postDeactivate(token, String(worker._id))

    expect(response.status).toBe(200)
    expect(response.body.worker).toMatchObject({
      _id: String(worker._id), accountState: 'deactivated', assignable: false, isActive: false,
    })
    const sessions = await AuthSession.find({ userId: worker._id }).lean()
    expect(sessions).toHaveLength(2)
    expect(sessions.every((session) => session.revokedAt instanceof Date)).toBe(true)
    expect(sessions.every((session) => session.revocationReason === 'account_deactivated')).toBe(true)
    expect(secondSession.revokedAt).toBeUndefined()
    expect((await getWorkers(workerToken)).status).toBe(401)
  })

  it('no expone nombres ajenos en el detalle de impedimentos', async () => {
    const { token } = await coordinator()
    const worker = await activeWorker('Con Visita Incoherente')
    const visit = await futureVisitFor(worker)
    await AssistedPerson.updateOne(
      { _id: visit.assistedPersonId },
      { $set: { companyId: OTHER_COMPANY_ID } },
    )

    const response = await postDeactivate(token, String(worker._id))

    expect(response.status).toBe(409)
    expect(response.body.error.details).toEqual([
      expect.objectContaining({ visitId: String(visit._id), assistedPersonName: null }),
    ])
  })

  it('reanuda una desactivación parcial sin reevaluar los bloqueos', async () => {
    const { token } = await coordinator()
    const worker = await activeWorker('Parcial')
    const session = await createSession(sessionData({
      userId: worker._id, currentRefreshHash: randomBytes(16).toString('hex'),
    }))
    // Paso 1 ya confirmado en un intento anterior; queda la revocación.
    await User.updateOne({ _id: worker._id }, { $set: { isActive: false } })
    // Una visita futura creada después no debe atrapar la recuperación.
    await futureVisitFor(worker)

    const response = await postDeactivate(token, String(worker._id))

    expect(response.status).toBe(200)
    const storedSession = await AuthSession.findById(session._id).lean()
    expect(storedSession.revokedAt).toBeInstanceOf(Date)
    expect(storedSession.revocationReason).toBe('account_deactivated')
  })

  it('responde el mismo 404 para ajena e inexistente y 409 para una pendiente', async () => {
    const { token } = await coordinator()
    const foreign = await activeWorker('Ajena', OTHER_COMPANY_ID)
    const pending = await pendingWorker('Pendiente')

    const foreignResponse = await postDeactivate(token, String(foreign._id))
    const missingResponse = await postDeactivate(token, '507f1f77bcf86cd799439099')
    expect(foreignResponse.status).toBe(404)
    expect(missingResponse.body).toEqual(foreignResponse.body)

    const pendingResponse = await postDeactivate(token, String(pending._id))
    expect(pendingResponse.status).toBe(409)
    expect(pendingResponse.body.error.code).toBe('RESOURCE_STATE_CONFLICT')
  })

  it('createVisit rechaza asignar cuentas pendientes y desactivadas', async () => {
    const person = await AssistedPerson.create({
      name: 'María Ejemplo', companyId: COMPANY_ID,
    })
    const startAt = new Date(Date.now() + 86_400_000)
    const endAt = new Date(startAt.getTime() + 3_600_000)

    for (const worker of [await pendingWorker('Pendiente'), await deactivatedWorker('Desactivada')]) {
      await expect(createVisit({
        companyId: COMPANY_ID,
        assistedPersonId: person._id,
        caregiverId: worker._id,
        startAt,
        endAt,
      })).rejects.toMatchObject({ code: 'INACTIVE_CAREGIVER' })
    }
    expect(await Visit.countDocuments({ assistedPersonId: person._id })).toBe(0)
  })
})

async function workerSessionWithRefresh(worker) {
  const refreshToken = generateRefreshToken()
  const csrfToken = generateCsrfToken()
  const session = await createSession(sessionData({
    userId: worker._id,
    currentRefreshHash: hashRefreshToken(refreshToken),
    csrfToken,
  }))
  return { session, refreshToken, csrfToken }
}

function postRefresh({ refreshToken, csrfToken }) {
  return request(app)
    .post('/api/auth/refresh')
    .set('Origin', ORIGIN)
    .set('Cookie', `refreshToken=${refreshToken}`)
    .set('X-CSRF-Token', csrfToken)
}

describe('refresh tras desactivar y recuperación (#222)', () => {
  it('rechaza el refresh cuando la sesión ya fue revocada por la desactivación', async () => {
    const { token } = await coordinator()
    const worker = await activeWorker('Con Refresh')
    const refresh = await workerSessionWithRefresh(worker)

    expect((await postDeactivate(token, String(worker._id))).status).toBe(200)

    const response = await postRefresh(refresh)
    expect(response.status).toBe(401)
    expect(response.headers['set-cookie']).toBeUndefined()
  })

  it('rechaza el refresh en la ventana entre el paso 1 y la revocación, y el reintento completa', async () => {
    const { token } = await coordinator()
    const worker = await activeWorker('Ventana')
    const refresh = await workerSessionWithRefresh(worker)

    const revocation = vi.spyOn(AuthSession, 'updateMany')
      .mockRejectedValueOnce(new mongo.MongoNetworkError('Fallo controlado de prueba.'))
    try {
      const failed = await postDeactivate(token, String(worker._id))
      expect(failed.status).toBe(503)
      expect(failed.body.error.code).toBe('SERVICE_UNAVAILABLE')
    } finally {
      revocation.mockRestore()
    }

    expect(await User.findById(worker._id).lean()).toMatchObject({ isActive: false })
    expect(await AuthSession.findById(refresh.session._id).lean()).toMatchObject({ revokedAt: null })
    // Una visita aparecida tras el primer paso no debe atrapar el reintento.
    await futureVisitFor(worker)

    const inWindow = await postRefresh(refresh)
    expect(inWindow.status).toBe(401)
    expect(inWindow.body.error.code).toBe('REFRESH_TOKEN_INVALID')
    expect(inWindow.headers['set-cookie']).toBeUndefined()

    const recovered = await postDeactivate(token, String(worker._id))
    expect(recovered.status).toBe(200)

    const storedSession = await AuthSession.findById(refresh.session._id).lean()
    expect(storedSession.revocationReason).toBe('account_deactivated')

    const afterRecovery = await postRefresh(refresh)
    expect(afterRecovery.status).toBe(401)
    expect(afterRecovery.body.error.code).toBe('SESSION_REVOKED')
    expect(afterRecovery.headers['set-cookie']).toBeUndefined()
  })
})
