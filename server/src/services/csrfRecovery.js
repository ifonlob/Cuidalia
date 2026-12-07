import { isAccessTokenId } from '../utils/isAccessTokenId.js'
import { isCsrfTokenFormat } from '../utils/csrfToken.js'
import { hashRefreshToken, isRefreshTokenFormat } from '../utils/refreshToken.js'

const MATCH_STATES = new Set(['current', 'consumed', 'vigente', 'consumida'])

function normalizeLookup(result) {
  if (!result || typeof result !== 'object') return null

  if (result.session && typeof result.session === 'object') {
    return { session: result.session, match: result.match }
  }

  if ('_id' in result && 'match' in result) {
    return { session: result, match: result.match }
  }

  return null
}

function assertConsistentSession(session) {
  if (!isAccessTokenId(String(session._id))) {
    throw new Error('Identificador de sesión inconsistente.')
  }
  if (!(session.expiresAt instanceof Date) || !Number.isFinite(session.expiresAt.getTime())) {
    throw new Error('Fecha de caducidad de sesión inconsistente.')
  }
  if (!(session.revokedAt === null || session.revokedAt instanceof Date)) {
    throw new Error('Estado de revocación de sesión inconsistente.')
  }
}

export function createCsrfRecovery({
  findSessionByRefreshHash,
  findUserById,
  now = () => new Date(),
}) {
  if (typeof findSessionByRefreshHash !== 'function') {
    throw new TypeError('Falta findSessionByRefreshHash para recuperar el CSRF.')
  }
  if (typeof findUserById !== 'function') {
    throw new TypeError('Falta findUserById para recuperar el CSRF.')
  }

  return async function recoverCsrf(refreshToken) {
    if (!isRefreshTokenFormat(refreshToken)) return { status: 'invalid' }

    const lookup = normalizeLookup(
      await findSessionByRefreshHash(hashRefreshToken(refreshToken), { includeCsrf: true }),
    )
    if (!lookup || !MATCH_STATES.has(lookup.match)) return { status: 'invalid' }

    const { session } = lookup
    assertConsistentSession(session)

    if (session.revokedAt !== null) return { status: 'invalid' }
    if (session.expiresAt.getTime() <= now().getTime()) return { status: 'invalid' }

    const user = await findUserById(session.userId)
    if (user?.isActive !== true) return { status: 'invalid' }

    if (!isCsrfTokenFormat(session.csrfToken)) {
      throw new Error('CSRF de sesión inconsistente.')
    }

    return {
      status: 'ok',
      csrfToken: session.csrfToken,
      sessionId: String(session._id),
    }
  }
}
