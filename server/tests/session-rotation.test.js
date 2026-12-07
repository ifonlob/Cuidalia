import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import AuthSession from '../src/models/AuthSession.js'
import { rotateRefreshToken } from '../src/services/sessions.js'
import {
  consumedHashes,
  sessionData,
} from './helpers/persistence-fixtures.js'
import {
  clearCollections,
  connectTestDatabase,
  disconnectTestDatabase,
} from './helpers/test-database.js'

const NOW = new Date('2030-01-01T00:00:00.000Z')
const FUTURE = new Date('2030-01-02T00:00:00.000Z')
const PAST = new Date('2029-12-31T00:00:00.000Z')

async function createActiveSession(overrides = {}) {
  return AuthSession.create(
    sessionData({ expiresAt: FUTURE, ...overrides }),
  )
}

async function readSession(sessionId) {
  return AuthSession.findById(sessionId).lean()
}

describe('rotación de refresh token', () => {
  beforeAll(async () => {
    await connectTestDatabase('rotation')
    await AuthSession.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(AuthSession)
  })

  it('rota la huella, conserva expiresAt y añade la anterior al historial', async () => {
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })
    const expiresAt = session.expiresAt

    const result = await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'hash-0',
      newRefreshHash: 'hash-1',
      now: NOW,
    })

    expect(result).toMatchObject({
      status: 'rotated',
      sessionId: session._id,
      userId: session.userId,
    })
    expect(result.expiresAt.getTime()).toBe(expiresAt.getTime())

    const stored = await readSession(session._id)
    expect(stored.currentRefreshHash).toBe('hash-1')
    expect(stored.consumedRefreshHashes).toEqual(['hash-0'])
    expect(stored.revokedAt).toBeNull()
    expect(stored.expiresAt.getTime()).toBe(expiresAt.getTime())
  })

  it('no modifica la sesión con una huella desconocida', async () => {
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })

    const result = await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'unknown-hash',
      newRefreshHash: 'hash-1',
      now: NOW,
    })

    expect(result).toEqual({ status: 'not_applied', reason: 'hash_mismatch' })

    const stored = await readSession(session._id)
    expect(stored.currentRefreshHash).toBe('hash-0')
    expect(stored.consumedRefreshHashes).toEqual([])
    expect(stored.revokedAt).toBeNull()
  })

  it('detecta una huella consumida sin modificarla', async () => {
    const session = await createActiveSession({
      currentRefreshHash: 'hash-0',
      consumedRefreshHashes: ['old-hash'],
    })

    const result = await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'old-hash',
      newRefreshHash: 'hash-1',
      now: NOW,
    })

    expect(result).toEqual({ status: 'not_applied', reason: 'reused' })

    const stored = await readSession(session._id)
    expect(stored.currentRefreshHash).toBe('hash-0')
    expect(stored.consumedRefreshHashes).toEqual(['old-hash'])
    expect(stored.revokedAt).toBeNull()
  })

  it('no rota una sesión caducada aunque el documento siga existiendo', async () => {
    const session = await createActiveSession({
      currentRefreshHash: 'hash-0',
      expiresAt: PAST,
    })

    const result = await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'hash-0',
      newRefreshHash: 'hash-1',
      now: NOW,
    })

    expect(result).toEqual({ status: 'not_applied', reason: 'expired' })

    const stored = await readSession(session._id)
    expect(stored.currentRefreshHash).toBe('hash-0')
    expect(stored.consumedRefreshHashes).toEqual([])
    expect(stored.revokedAt).toBeNull()
    expect(stored.expiresAt.getTime()).toBe(PAST.getTime())
  })

  it('no rota una sesión revocada', async () => {
    const revokedAt = new Date('2029-12-01T00:00:00.000Z')
    const session = await createActiveSession({
      currentRefreshHash: 'hash-0',
      revokedAt,
      revocationReason: 'logout',
    })

    const result = await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'hash-0',
      newRefreshHash: 'hash-1',
      now: NOW,
    })

    expect(result).toEqual({ status: 'not_applied', reason: 'revoked' })

    const stored = await readSession(session._id)
    expect(stored.currentRefreshHash).toBe('hash-0')
    expect(stored.consumedRefreshHashes).toEqual([])
    expect(stored.revokedAt.getTime()).toBe(revokedAt.getTime())
    expect(stored.revocationReason).toBe('logout')
  })

  it('devuelve not_applied si la sesión no existe', async () => {
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })
    const missingId = session._id
    await AuthSession.deleteOne({ _id: missingId })

    const result = await rotateRefreshToken({
      sessionId: missingId,
      expectedRefreshHash: 'hash-0',
      newRefreshHash: 'hash-1',
      now: NOW,
    })

    expect(result).toEqual({ status: 'not_applied', reason: 'missing' })
  })

  it('permite la rotación 2.048 y la siguiente revoca por límite', async () => {
    const history = consumedHashes(2047)
    const session = await createActiveSession({
      currentRefreshHash: 'hash-0',
      consumedRefreshHashes: history,
    })
    const expiresAt = session.expiresAt

    const rotated = await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'hash-0',
      newRefreshHash: 'hash-1',
      now: NOW,
    })

    expect(rotated.status).toBe('rotated')

    const atLimit = await readSession(session._id)
    expect(atLimit.consumedRefreshHashes).toHaveLength(2048)
    expect(atLimit.consumedRefreshHashes.slice(0, 2047)).toEqual(history)
    expect(atLimit.consumedRefreshHashes.at(-1)).toBe('hash-0')
    expect(atLimit.expiresAt.getTime()).toBe(expiresAt.getTime())

    const limited = await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'hash-1',
      newRefreshHash: 'hash-2',
      now: NOW,
    })

    expect(limited).toEqual({
      status: 'rotation_limited',
      sessionId: session._id,
    })

    const revoked = await readSession(session._id)
    expect(revoked.currentRefreshHash).toBe('hash-1')
    expect(revoked.consumedRefreshHashes).toHaveLength(2048)
    expect(revoked.consumedRefreshHashes.slice(0, 2047)).toEqual(history)
    expect(revoked.consumedRefreshHashes.at(-1)).toBe('hash-0')
    expect(revoked.revokedAt).toBeInstanceOf(Date)
    expect(revoked.revocationReason).toBe('rotation_limit')
    expect(revoked.expiresAt.getTime()).toBe(expiresAt.getTime())

    const repeated = await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'hash-1',
      newRefreshHash: 'hash-3',
      now: NOW,
    })

    expect(repeated).toEqual({ status: 'not_applied', reason: 'revoked' })

    const afterRepeat = await readSession(session._id)
    expect(afterRepeat.revokedAt.getTime()).toBe(revoked.revokedAt.getTime())
    expect(afterRepeat.revocationReason).toBe('rotation_limit')
  })

  it('no supera el límite con dos rotaciones concurrentes', async () => {
    const history = consumedHashes(2047)
    const session = await createActiveSession({
      currentRefreshHash: 'hash-0',
      consumedRefreshHashes: history,
    })

    const results = await Promise.all([
      rotateRefreshToken({
        sessionId: session._id,
        expectedRefreshHash: 'hash-0',
        newRefreshHash: 'hash-1',
        now: NOW,
      }),
      rotateRefreshToken({
        sessionId: session._id,
        expectedRefreshHash: 'hash-0',
        newRefreshHash: 'hash-2',
        now: NOW,
      }),
    ])

    const rotated = results.filter((result) => result.status === 'rotated')
    const notApplied = results.filter((result) => result.status === 'not_applied')

    expect(rotated).toHaveLength(1)
    expect(notApplied).toHaveLength(1)
    expect(notApplied[0].reason).toBe('reused')

    const stored = await readSession(session._id)
    expect(stored.consumedRefreshHashes).toHaveLength(2048)
    expect(stored.consumedRefreshHashes.slice(0, 2047)).toEqual(history)
    expect(['hash-1', 'hash-2']).toContain(stored.currentRefreshHash)
    expect(stored.revokedAt).toBeNull()

    const limited = await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: stored.currentRefreshHash,
      newRefreshHash: 'hash-3',
      now: NOW,
    })

    expect(limited.status).toBe('rotation_limited')
  })

  it('propaga la colisión del índice único sin dejar una rotación parcial', async () => {
    await createActiveSession({ currentRefreshHash: 'occupied-hash' })
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })

    await expect(
      rotateRefreshToken({
        sessionId: session._id,
        expectedRefreshHash: 'hash-0',
        newRefreshHash: 'occupied-hash',
        now: NOW,
      }),
    ).rejects.toMatchObject({ code: 11000 })

    const stored = await readSession(session._id)
    expect(stored.currentRefreshHash).toBe('hash-0')
    expect(stored.consumedRefreshHashes).toEqual([])
    expect(stored.revokedAt).toBeNull()
  })
})
