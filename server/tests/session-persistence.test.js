import { Types } from 'mongoose'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import AuthSession from '../src/models/AuthSession.js'
import {
  createSession,
  findSessionById,
  findSessionByRefreshHash,
} from '../src/services/sessions.js'
import {
  consumedHashes,
  sessionData,
} from './helpers/persistence-fixtures.js'
import {
  clearCollections,
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

const SESSION_STATE_FIELDS = ['_id', 'expiresAt', 'revokedAt', 'userId']

describe('persistencia de sesiones', () => {
  beforeAll(async () => {
    await connectTestDatabase('sessions')
    await AuthSession.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(AuthSession)
  })

  it('declara los índices de userId, huella vigente, historial y TTL', async () => {
    const indexes = await AuthSession.collection.indexes()

    expect(indexes).toContainEqual(expect.objectContaining({ key: { userId: 1 } }))
    expect(indexes).toContainEqual(
      expect.objectContaining({ key: { currentRefreshHash: 1 }, unique: true }),
    )
    expect(indexes).toContainEqual(
      expect.objectContaining({ key: { consumedRefreshHashes: 1 } }),
    )
    expect(indexes).toContainEqual(
      expect.objectContaining({ key: { expiresAt: 1 }, expireAfterSeconds: 0 }),
    )
  })

  it('no declara un campo status', () => {
    expect(AuthSession.schema.path('status')).toBeUndefined()
  })

  it('crea una sesión activa sin historial ni revocación', async () => {
    const input = sessionData()

    const session = await createSession(input)
    const stored = await AuthSession.findById(session._id).select('+csrfToken').lean()

    expect(stored.consumedRefreshHashes).toEqual([])
    expect(stored.revokedAt).toBeNull()
    expect(stored.revocationReason).toBeNull()
    expect(stored.csrfToken).toBe(input.csrfToken)
  })

  it('devuelve el expiresAt exacto y el userId como ObjectId', async () => {
    const input = sessionData({ expiresAt: new Date('2030-01-01T00:00:00.000Z') })

    const session = await createSession(input)

    expect(session._id).toBeInstanceOf(Types.ObjectId)
    expect(session.userId).toBeInstanceOf(Types.ObjectId)
    expect(session.expiresAt).toBeInstanceOf(Date)
    expect(session.expiresAt.getTime()).toBe(input.expiresAt.getTime())
    expect(session.userId.equals(input.userId)).toBe(true)
  })

  it('lee por id sin exponer hashes ni CSRF y normaliza revokedAt a null', async () => {
    const created = await createSession(sessionData())

    const session = await findSessionById(created._id)

    expect(Object.keys(session).sort()).toEqual(SESSION_STATE_FIELDS)
    expect(session.userId).toBeInstanceOf(Types.ObjectId)
    expect(session.revokedAt).toBeNull()
    expect(session).not.toHaveProperty('csrfToken')
    expect(session).not.toHaveProperty('currentRefreshHash')
    expect(session).not.toHaveProperty('consumedRefreshHashes')
  })

  it('devuelve null si la sesión no existe', async () => {
    await expect(findSessionById(new Types.ObjectId())).resolves.toBeNull()
  })

  it('mantiene la fecha de revocación y oculta los secretos', async () => {
    const revokedAt = new Date('2029-01-01T00:00:00.000Z')
    const created = await createSession(sessionData())
    await AuthSession.updateOne(
      { _id: created._id },
      { $set: { revokedAt, revocationReason: 'logout' } },
    )

    const session = await findSessionById(created._id)

    expect(session.revokedAt.getTime()).toBe(revokedAt.getTime())
    expect(session).not.toHaveProperty('csrfToken')
    expect(session).not.toHaveProperty('currentRefreshHash')
  })
})

describe('búsqueda de sesión por huella de refresh', () => {
  beforeAll(async () => {
    await connectTestDatabase('sessions')
    await AuthSession.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(AuthSession)
  })

  it('identifica la huella vigente sin exponer CSRF ni hashes', async () => {
    const created = await createSession(
      sessionData({ currentRefreshHash: 'current-hash' }),
    )

    const session = await findSessionByRefreshHash('current-hash')

    expect(session).toMatchObject({
      _id: created._id,
      userId: created.userId,
      revokedAt: null,
      match: 'current',
    })
    expect(session.userId).toBeInstanceOf(Types.ObjectId)
    expect(session).not.toHaveProperty('csrfToken')
    expect(session).not.toHaveProperty('currentRefreshHash')
    expect(session).not.toHaveProperty('consumedRefreshHashes')
  })

  it('identifica una huella consumida', async () => {
    const created = await AuthSession.create(
      sessionData({
        currentRefreshHash: 'current-hash',
        consumedRefreshHashes: ['old-hash', 'older-hash'],
      }),
    )

    const session = await findSessionByRefreshHash('old-hash')

    expect(session).toMatchObject({
      _id: created._id,
      revokedAt: null,
      match: 'consumed',
    })
  })

  it('devuelve null para una huella desconocida', async () => {
    await createSession(sessionData({ currentRefreshHash: 'current-hash' }))

    await expect(findSessionByRefreshHash('unknown-hash')).resolves.toBeNull()
  })

  it('incluye el CSRF solo cuando se solicita expresamente', async () => {
    await createSession(
      sessionData({ currentRefreshHash: 'current-hash', csrfToken: 'csrf-value' }),
    )

    const session = await findSessionByRefreshHash('current-hash', {
      includeCsrf: true,
    })

    expect(session.csrfToken).toBe('csrf-value')
    expect(session).not.toHaveProperty('currentRefreshHash')
    expect(session).not.toHaveProperty('consumedRefreshHashes')
  })

  it('no devuelve una sesión si la huella está vacía', async () => {
    await AuthSession.create(
      sessionData({ consumedRefreshHashes: consumedHashes(3) }),
    )

    await expect(findSessionByRefreshHash('')).resolves.toBeNull()
  })
})
