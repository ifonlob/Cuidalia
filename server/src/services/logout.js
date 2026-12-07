import { isAccessTokenId } from '../utils/isAccessTokenId.js'
import { hashRefreshToken, isRefreshTokenFormat } from '../utils/refreshToken.js'

export async function identifyLogoutSession({ sessionId, refreshToken }, findSessionByRefreshHash) {
  if (!isRefreshTokenFormat(refreshToken)) return { kind: 'inactive' }

  const session = await findSessionByRefreshHash(hashRefreshToken(refreshToken), { includeCsrf: true })
  if (session === null) return { kind: 'inactive' }

  if (!session || !['current', 'consumed'].includes(session.match) || !isAccessTokenId(String(session._id)) ||
      !(session.expiresAt instanceof Date) || !Number.isFinite(session.expiresAt.getTime()) ||
      !(session.revokedAt === null || (session.revokedAt instanceof Date && Number.isFinite(session.revokedAt.getTime())))) {
    throw new Error('Resultado de sesión inconsistente.')
  }
  if (session.revokedAt !== null || session.expiresAt.getTime() <= Date.now()) return { kind: 'inactive' }
  if (String(session._id).toLowerCase() !== sessionId.toLowerCase()) return { kind: 'mismatch' }
  return { kind: 'active', session }
}

export function createLogout({ findSessionByRefreshHash, revokeSession, validateCsrf }) {
  return async function logout(input) {
    const identified = await identifyLogoutSession(input, findSessionByRefreshHash)
    if (identified.kind === 'inactive') return { kind: 'done' }
    if (identified.kind === 'mismatch') return identified

    const { session } = identified
    if (typeof session.csrfToken !== 'string' || session.csrfToken.length === 0) {
      throw new Error('CSRF de sesión inconsistente.')
    }
    if (await validateCsrf(input.csrfToken, session.csrfToken) !== true) return { kind: 'csrf_invalid' }

    const result = await revokeSession(session._id, 'logout')
    if (result?.status === 'revoked' && String(result.sessionId) === String(session._id)) return { kind: 'done' }
    if (result?.status !== 'not_revoked') throw new Error('Resultado de revocación inconsistente.')

    const current = await identifyLogoutSession(input, findSessionByRefreshHash)
    if (current.kind === 'inactive') return { kind: 'done' }
    if (current.kind === 'mismatch') return current
    throw new Error('No se pudo confirmar el cierre de la sesión.')
  }
}
