import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import AuthSession from '../src/models/AuthSession.js'
import {
  findSessionByRefreshHash,
  revokeSession,
  rotateRefreshToken,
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

const NOW = new Date('2030-01-01T00:00:00.000Z')
const LATER = new Date('2030-01-01T01:00:00.000Z')
const FUTURE = new Date('2030-01-02T00:00:00.000Z')
const PAST = new Date('2029-12-31T00:00:00.000Z')

async function createActiveSession(overrides = {}) {
  return AuthSession.create(sessionData({ expiresAt: FUTURE, ...overrides }))
}

async function readSession(sessionId) {
  return AuthSession.findById(sessionId).lean()
}

describe('revocación de sesiones', () => {
  beforeAll(async () => {
    await connectTestDatabase('revocation')
    await AuthSession.syncIndexes()
  })

  afterAll(async () => {
    await disconnectTestDatabase()
  })

  beforeEach(async () => {
    await clearCollections(AuthSession)
  })

  it('revoca una sesión activa por logout', async () => {
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })

    const result = await revokeSession(session._id, 'logout', { now: NOW })

    expect(result).toEqual({ status: 'revoked', sessionId: session._id })

    const stored = await readSession(session._id)
    expect(stored.revokedAt.getTime()).toBe(NOW.getTime())
    expect(stored.revocationReason).toBe('logout')
    expect(stored.currentRefreshHash).toBe('hash-0')
    expect(stored.consumedRefreshHashes).toEqual([])
  })

  it('no sobrescribe una revocación confirmada', async () => {
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })
    await revokeSession(session._id, 'logout', { now: NOW })
    const first = await readSession(session._id)

    const result = await revokeSession(session._id, 'logout', { now: LATER })

    expect(result).toEqual({ status: 'not_revoked', reason: 'already_revoked' })

    const stored = await readSession(session._id)
    expect(stored.revokedAt.getTime()).toBe(first.revokedAt.getTime())
    expect(stored.revocationReason).toBe('logout')
  })

  it('no revoca una sesión caducada aunque siga existiendo', async () => {
    const session = await createActiveSession({
      currentRefreshHash: 'hash-0',
      expiresAt: PAST,
    })

    const result = await revokeSession(session._id, 'logout', { now: NOW })

    expect(result).toEqual({ status: 'not_revoked', reason: 'expired' })

    const stored = await readSession(session._id)
    expect(stored.revokedAt).toBeNull()
    expect(stored.revocationReason).toBeNull()
  })

  it('devuelve not_revoked si la sesión no existe', async () => {
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })
    await AuthSession.deleteOne({ _id: session._id })

    const result = await revokeSession(session._id, 'logout', { now: NOW })

    expect(result).toEqual({ status: 'not_revoked', reason: 'missing' })
  })

  it('revoca por reutilización solo si la huella está consumida', async () => {
    const session = await createActiveSession({
      currentRefreshHash: 'hash-0',
      consumedRefreshHashes: ['stolen-hash'],
    })

    const result = await revokeSession(session._id, 'refresh_reuse', {
      presentedHash: 'stolen-hash',
      now: NOW,
    })

    expect(result).toEqual({ status: 'revoked', sessionId: session._id })

    const stored = await readSession(session._id)
    expect(stored.revokedAt.getTime()).toBe(NOW.getTime())
    expect(stored.revocationReason).toBe('refresh_reuse')
    expect(stored.consumedRefreshHashes).toEqual(['stolen-hash'])
  })

  it('no revoca por reutilización con la huella vigente ni con una desconocida', async () => {
    const session = await createActiveSession({
      currentRefreshHash: 'hash-0',
      consumedRefreshHashes: ['stolen-hash'],
    })

    await expect(
      revokeSession(session._id, 'refresh_reuse', {
        presentedHash: 'hash-0',
        now: NOW,
      }),
    ).resolves.toEqual({ status: 'not_revoked', reason: 'condition_not_met' })

    await expect(
      revokeSession(session._id, 'refresh_reuse', {
        presentedHash: 'unknown-hash',
        now: NOW,
      }),
    ).resolves.toEqual({ status: 'not_revoked', reason: 'condition_not_met' })

    const stored = await readSession(session._id)
    expect(stored.revokedAt).toBeNull()
    expect(stored.consumedRefreshHashes).toEqual(['stolen-hash'])
  })

  it('revoca por límite solo con la huella vigente y el historial completo', async () => {
    const history = consumedHashes(2048)
    const session = await createActiveSession({
      currentRefreshHash: 'hash-0',
      consumedRefreshHashes: history,
    })

    const result = await revokeSession(session._id, 'rotation_limit', {
      expectedRefreshHash: 'hash-0',
      now: NOW,
    })

    expect(result).toEqual({ status: 'revoked', sessionId: session._id })

    const stored = await readSession(session._id)
    expect(stored.revokedAt.getTime()).toBe(NOW.getTime())
    expect(stored.revocationReason).toBe('rotation_limit')
    expect(stored.consumedRefreshHashes).toHaveLength(2048)
    expect(stored.consumedRefreshHashes).toEqual(history)
  })

  it('no revoca por límite si el historial está por debajo o la huella no es la vigente', async () => {
    const below = await createActiveSession({
      currentRefreshHash: 'hash-0',
      consumedRefreshHashes: consumedHashes(2047),
    })
    const changed = await createActiveSession({
      currentRefreshHash: 'hash-1',
      consumedRefreshHashes: consumedHashes(2048),
    })

    await expect(
      revokeSession(below._id, 'rotation_limit', {
        expectedRefreshHash: 'hash-0',
        now: NOW,
      }),
    ).resolves.toEqual({ status: 'not_revoked', reason: 'condition_not_met' })

    await expect(
      revokeSession(changed._id, 'rotation_limit', {
        expectedRefreshHash: 'other-hash',
        now: NOW,
      }),
    ).resolves.toEqual({ status: 'not_revoked', reason: 'condition_not_met' })

    expect((await readSession(below._id)).revokedAt).toBeNull()
    expect((await readSession(changed._id)).revokedAt).toBeNull()
  })

  it('rechaza motivos fuera del catálogo interno', async () => {
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })

    await expect(
      revokeSession(session._id, 'otro_motivo', { now: NOW }),
    ).rejects.toThrow(RangeError)
  })

  it('revoca después de rotar y bloquea la huella nueva', async () => {
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })
    await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'hash-0',
      newRefreshHash: 'hash-1',
      now: NOW,
    })

    const result = await revokeSession(session._id, 'logout', { now: NOW })
    expect(result).toEqual({ status: 'revoked', sessionId: session._id })

    const stored = await readSession(session._id)
    expect(stored.currentRefreshHash).toBe('hash-1')
    expect(stored.consumedRefreshHashes).toEqual(['hash-0'])
    expect(stored.revokedAt.getTime()).toBe(NOW.getTime())

    const laterRotation = await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'hash-1',
      newRefreshHash: 'hash-2',
      now: NOW,
    })
    expect(laterRotation).toEqual({ status: 'not_applied', reason: 'revoked' })
  })

  it('cierra con una huella consumida tras la rotación', async () => {
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })
    await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'hash-0',
      newRefreshHash: 'hash-1',
      now: NOW,
    })

    const found = await findSessionByRefreshHash('hash-0')
    expect(found.match).toBe('consumed')

    const result = await revokeSession(found._id, 'logout', { now: NOW })
    expect(result).toEqual({ status: 'revoked', sessionId: session._id })
  })

  it('si gana el logout, la rotación posterior no escribe', async () => {
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })
    await revokeSession(session._id, 'logout', { now: NOW })

    const rotation = await rotateRefreshToken({
      sessionId: session._id,
      expectedRefreshHash: 'hash-0',
      newRefreshHash: 'hash-1',
      now: NOW,
    })

    expect(rotation).toEqual({ status: 'not_applied', reason: 'revoked' })

    const stored = await readSession(session._id)
    expect(stored.currentRefreshHash).toBe('hash-0')
    expect(stored.consumedRefreshHashes).toEqual([])
  })

  it('mantiene un estado coherente si rotación y logout son concurrentes', async () => {
    const session = await createActiveSession({ currentRefreshHash: 'hash-0' })

    const [rotation, revocation] = await Promise.all([
      rotateRefreshToken({
        sessionId: session._id,
        expectedRefreshHash: 'hash-0',
        newRefreshHash: 'hash-1',
        now: NOW,
      }),
      revokeSession(session._id, 'logout', { now: NOW }),
    ])

    expect(revocation).toEqual({ status: 'revoked', sessionId: session._id })

    const stored = await readSession(session._id)
    expect(stored.revokedAt).toBeInstanceOf(Date)
    expect(stored.revocationReason).toBe('logout')

    if (rotation.status === 'rotated') {
      expect(stored.currentRefreshHash).toBe('hash-1')
      expect(stored.consumedRefreshHashes).toEqual(['hash-0'])
    } else {
      expect(rotation).toEqual({ status: 'not_applied', reason: 'revoked' })
      expect(stored.currentRefreshHash).toBe('hash-0')
      expect(stored.consumedRefreshHashes).toEqual([])
    }
  })

  it('confirma una sola revocación por reutilización concurrente', async () => {
    const session = await createActiveSession({
      currentRefreshHash: 'hash-0',
      consumedRefreshHashes: ['stolen-hash'],
    })

    const results = await Promise.all([
      revokeSession(session._id, 'refresh_reuse', {
        presentedHash: 'stolen-hash',
        now: NOW,
      }),
      revokeSession(session._id, 'refresh_reuse', {
        presentedHash: 'stolen-hash',
        now: NOW,
      }),
    ])

    expect(results.filter((result) => result.status === 'revoked')).toHaveLength(1)
    expect(
      results.filter(
        (result) => result.status === 'not_revoked' && result.reason === 'already_revoked',
      ),
    ).toHaveLength(1)

    const stored = await readSession(session._id)
    expect(stored.revocationReason).toBe('refresh_reuse')
    expect(stored.revokedAt.getTime()).toBe(NOW.getTime())
  })
})
