import { issueAccessToken } from '../utils/issueAccessToken.js'
import { generateRefreshToken, hashRefreshToken } from '../utils/refreshToken.js'

const rotationDenials = new Map([
  ['missing', 'REFRESH_TOKEN_INVALID'],
  ['hash_mismatch', 'REFRESH_TOKEN_INVALID'],
  ['expired', 'SESSION_EXPIRED'],
  ['revoked', 'SESSION_REVOKED'],
])

export function createRefresh({ config, findSessionByRefreshHash, rotateRefreshToken, revokeSession }) {
  async function revokeReuse(session, presentedHash) {
    const result = await revokeSession(session._id, 'refresh_reuse', { presentedHash, now: new Date(Date.now()) })
    if (result?.status === 'revoked' && String(result.sessionId) === String(session._id)) {
      return { code: 'REFRESH_TOKEN_REUSED' }
    }
    if (result?.status === 'not_revoked') {
      switch (result.reason) {
        case 'missing': return { code: 'REFRESH_TOKEN_INVALID' }
        case 'expired': return { code: 'SESSION_EXPIRED' }
        case 'already_revoked': return { code: 'SESSION_REVOKED' }
        case 'condition_not_met': {
          const current = await findSessionByRefreshHash(presentedHash)
          if (current === null) return { code: 'REFRESH_TOKEN_INVALID' }
          if (current && String(current._id) === String(session._id)) {
            if (current.expiresAt.getTime() <= Date.now()) return { code: 'SESSION_EXPIRED' }
            if (current.revokedAt instanceof Date && Number.isFinite(current.revokedAt.getTime())) {
              return { code: 'SESSION_REVOKED' }
            }
          }
          break
        }
      }
    }
    throw new Error('Revocación por reutilización no confirmada.')
  }

  return async function refresh(session, presentedHash) {
    if (session.match === 'consumed') return revokeReuse(session, presentedHash)

    const refreshToken = generateRefreshToken()
    const result = await rotateRefreshToken({
      sessionId: session._id, expectedRefreshHash: presentedHash,
      newRefreshHash: hashRefreshToken(refreshToken), now: new Date(Date.now()),
    })
    if (result?.status === 'not_applied') {
      if (result.reason === 'reused') return revokeReuse(session, presentedHash)
      const code = rotationDenials.get(result.reason)
      if (code) return { code }
    }
    if (String(result?.sessionId) !== String(session._id)) throw new Error('Sesión de rotación inconsistente.')
    if (result.status === 'rotation_limited') return { code: 'SESSION_ROTATION_LIMIT_REACHED' }
    if (result.status !== 'rotated' || String(result.userId) !== String(session.userId) ||
        !(result.expiresAt instanceof Date) || result.expiresAt.getTime() !== session.expiresAt.getTime()) {
      throw new Error('Rotación no confirmada.')
    }

    const { expiresAt } = result
    const accessToken = issueAccessToken({
      userId: String(result.userId), sessionId: String(result.sessionId), expiresAt,
    }, config)
    return { accessToken, refreshToken, expiresAt }
  }
}
