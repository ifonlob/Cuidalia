import { isAccessTokenId } from '../utils/isAccessTokenId.js'
import { hashRefreshToken } from '../utils/refreshToken.js'

export async function identifyLogoutSession({ sessionId, refreshToken }, findSessionByRefreshHash) {
  if (typeof refreshToken !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(refreshToken) ||
      Buffer.from(refreshToken, 'base64url').toString('base64url') !== refreshToken) {
    return { kind: 'inactive' }
  }

  const found = await findSessionByRefreshHash(hashRefreshToken(refreshToken), { includeCsrf: true })
  if (found === null) return { kind: 'inactive' }

  const { session, match } = found
  if (!session || !['vigente', 'consumida'].includes(match) || !isAccessTokenId(String(session._id)) ||
      !(session.expiresAt instanceof Date) || !Number.isFinite(session.expiresAt.getTime()) ||
      !(session.revokedAt === null || (session.revokedAt instanceof Date && Number.isFinite(session.revokedAt.getTime())))) {
    throw new Error('Resultado de sesión inconsistente.')
  }
  if (session.revokedAt !== null || session.expiresAt.getTime() <= Date.now()) return { kind: 'inactive' }
  if (String(session._id).toLowerCase() !== sessionId.toLowerCase()) return { kind: 'mismatch' }
  return { kind: 'active', session }
}
