import AuthSession from '../models/AuthSession.js'

const SESSION_STATE_PROJECTION = '_id userId expiresAt revokedAt'

function toSessionState(session) {
  return {
    _id: session._id,
    userId: session.userId,
    expiresAt: session.expiresAt,
    revokedAt: session.revokedAt ?? null,
  }
}

export async function createSession(data) {
  const session = await AuthSession.create({
    userId: data.userId,
    currentRefreshHash: data.currentRefreshHash,
    csrfToken: data.csrfToken,
    expiresAt: data.expiresAt,
    consumedRefreshHashes: [],
    revokedAt: null,
    revocationReason: null,
  })

  return {
    _id: session._id,
    userId: session.userId,
    expiresAt: session.expiresAt,
  }
}

export async function findSessionById(sessionId) {
  const session = await AuthSession.findById(sessionId)
    .select(SESSION_STATE_PROJECTION)
    .lean()

  return session ? toSessionState(session) : null
}

export async function findSessionByRefreshHash(hash, { includeCsrf = false } = {}) {
  if (typeof hash !== 'string' || hash.length === 0) return null

  const projection = includeCsrf
    ? `${SESSION_STATE_PROJECTION} +csrfToken`
    : SESSION_STATE_PROJECTION

  let match = 'current'
  let session = await AuthSession.findOne({ currentRefreshHash: hash })
    .select(projection)
    .lean()

  if (!session) {
    match = 'consumed'
    session = await AuthSession.findOne({ consumedRefreshHashes: hash })
      .select(projection)
      .lean()
  }

  if (!session) return null

  const result = { ...toSessionState(session), match }
  if (includeCsrf) result.csrfToken = session.csrfToken

  return result
}

function assertMaxRotations(maxRotations) {
  if (!Number.isInteger(maxRotations) || maxRotations < 1) {
    throw new RangeError('El máximo de rotaciones debe ser un entero positivo.')
  }
}

function historyBelowLimit(maxRotations) {
  return { [`consumedRefreshHashes.${maxRotations - 1}`]: { $exists: false } }
}

function historyAtLimit(maxRotations) {
  return { [`consumedRefreshHashes.${maxRotations - 1}`]: { $exists: true } }
}

function classifyFailedRotation(session, expectedRefreshHash, now, maxRotations) {
  if (!session) return { status: 'not_applied', reason: 'missing' }
  if (session.revokedAt !== null) return { status: 'not_applied', reason: 'revoked' }
  if (session.expiresAt.getTime() <= now.getTime()) {
    return { status: 'not_applied', reason: 'expired' }
  }
  if (session.currentRefreshHash === expectedRefreshHash) {
    return session.consumedRefreshHashes.length >= maxRotations
      ? { status: 'limit' }
      : { status: 'not_applied', reason: 'hash_mismatch' }
  }
  if (session.consumedRefreshHashes.includes(expectedRefreshHash)) {
    return { status: 'not_applied', reason: 'reused' }
  }
  return { status: 'not_applied', reason: 'hash_mismatch' }
}

async function inspectFailedRotation({
  sessionId,
  expectedRefreshHash,
  now,
  maxRotations,
}) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const session = await AuthSession.findById(sessionId)
      .select('_id expiresAt revokedAt currentRefreshHash consumedRefreshHashes')
      .lean()
    const state = classifyFailedRotation(session, expectedRefreshHash, now, maxRotations)

    if (state.status !== 'limit') return state

    const revocation = await revokeSession(sessionId, 'rotation_limit', {
      expectedRefreshHash,
      now,
      maxRotations,
    })
    if (revocation.status === 'revoked') {
      return { status: 'rotation_limited', sessionId }
    }
  }

  return { status: 'not_applied', reason: 'hash_mismatch' }
}

export async function rotateRefreshToken({
  sessionId,
  expectedRefreshHash,
  newRefreshHash,
  now = new Date(),
  maxRotations = 2048,
}) {
  assertMaxRotations(maxRotations)

  const session = await AuthSession.findOneAndUpdate(
    {
      _id: sessionId,
      revokedAt: null,
      expiresAt: { $gt: now },
      currentRefreshHash: expectedRefreshHash,
      ...historyBelowLimit(maxRotations),
    },
    {
      $set: { currentRefreshHash: newRefreshHash },
      $push: { consumedRefreshHashes: expectedRefreshHash },
    },
    { returnDocument: 'after', projection: '_id userId expiresAt' },
  ).lean()

  if (session) {
    return {
      status: 'rotated',
      sessionId: session._id,
      userId: session.userId,
      expiresAt: session.expiresAt,
    }
  }

  return inspectFailedRotation({
    sessionId,
    expectedRefreshHash,
    now,
    maxRotations,
  })
}

const REVOCATION_REASONS = new Set(['logout', 'refresh_reuse', 'rotation_limit', 'account_deactivated'])

export async function revokeSessionsByUserId(userId, reason = 'account_deactivated', now = new Date()) {
  if (!REVOCATION_REASONS.has(reason)) {
    throw new RangeError('El motivo de revocación no está permitido.')
  }

  const result = await AuthSession.updateMany(
    { userId, revokedAt: null, expiresAt: { $gt: now } },
    { $set: { revokedAt: now, revocationReason: reason } },
  )

  return { revokedCount: result.modifiedCount }
}

export async function revokeSession(sessionId, reason, conditions = {}) {
  if (!REVOCATION_REASONS.has(reason)) {
    throw new RangeError('El motivo de revocación no está permitido.')
  }

  const {
    now = new Date(),
    presentedHash,
    expectedRefreshHash,
    maxRotations = 2048,
  } = conditions

  const filter = {
    _id: sessionId,
    revokedAt: null,
    expiresAt: { $gt: now },
  }

  if (reason === 'refresh_reuse') {
    if (typeof presentedHash !== 'string' || presentedHash.length === 0) {
      throw new RangeError('La revocación por reutilización exige la huella presentada.')
    }
    filter.consumedRefreshHashes = presentedHash
  }

  if (reason === 'rotation_limit') {
    assertMaxRotations(maxRotations)
    if (typeof expectedRefreshHash !== 'string' || expectedRefreshHash.length === 0) {
      throw new RangeError('La revocación por límite exige la huella vigente.')
    }
    filter.currentRefreshHash = expectedRefreshHash
    Object.assign(filter, historyAtLimit(maxRotations))
  }

  const result = await AuthSession.updateOne(filter, {
    $set: { revokedAt: now, revocationReason: reason },
  })

  if (result.matchedCount === 1) {
    return { status: 'revoked', sessionId }
  }

  const session = await AuthSession.findById(sessionId)
    .select('_id expiresAt revokedAt')
    .lean()

  if (!session) return { status: 'not_revoked', reason: 'missing' }
  if (session.revokedAt !== null) {
    return { status: 'not_revoked', reason: 'already_revoked' }
  }
  if (session.expiresAt.getTime() <= now.getTime()) {
    return { status: 'not_revoked', reason: 'expired' }
  }
  return { status: 'not_revoked', reason: 'condition_not_met' }
}
