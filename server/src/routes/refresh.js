import cookieParser from 'cookie-parser'
import { Router } from 'express'

import { createRefreshRateLimits } from '../middlewares/refreshRateLimit.js'
import { requireAllowedOrigin } from '../middlewares/requireAllowedOrigin.js'
import { isAccessTokenId } from '../utils/isAccessTokenId.js'
import { isCsrfTokenFormat, validateCsrfToken } from '../utils/csrfToken.js'
import { hashRefreshToken, isRefreshTokenFormat } from '../utils/refreshToken.js'
import { sanitizeAuthError } from '../utils/sanitizeAuthError.js'

function rejectRefresh(next, status, code) {
  return next(Object.assign(new Error('Renovación rechazada.'), { status, code }))
}

function sanitizeFailures(step) {
  return async (req, res, next) => {
    try {
      return await step(req, res, next)
    } catch (error) {
      return next(sanitizeAuthError(error))
    }
  }
}

export function createRefreshRouter({ validateOrigin, findSessionByRefreshHash, findUserById, handleRefresh, ...limits }) {
  const router = Router()
  const { byIp, bySession } = createRefreshRateLimits(limits)

  const checkSession = async (req, _res, next) => {
    const token = req.cookies.refreshToken
    if (!isRefreshTokenFormat(token)) return rejectRefresh(next, 401, 'REFRESH_TOKEN_INVALID')

    const presentedHash = hashRefreshToken(token)
    const session = await findSessionByRefreshHash(presentedHash, { includeCsrf: true })
    if (session === null) return rejectRefresh(next, 401, 'REFRESH_TOKEN_INVALID')
    if (!session || !['current', 'consumed'].includes(session.match) ||
        !isAccessTokenId(String(session._id)) || !isAccessTokenId(String(session.userId)) ||
        !(session.expiresAt instanceof Date) || !Number.isFinite(session.expiresAt.getTime()) ||
        !(session.revokedAt === null || (session.revokedAt instanceof Date && Number.isFinite(session.revokedAt.getTime())))) {
      throw new Error('Estado de sesión inconsistente.')
    }

    if (session.expiresAt.getTime() <= Date.now()) return rejectRefresh(next, 401, 'SESSION_EXPIRED')
    if (session.revokedAt !== null) return rejectRefresh(next, 401, 'SESSION_REVOKED')
    const user = await findUserById(session.userId)
    if (user?.isActive !== true) return rejectRefresh(next, 401, 'REFRESH_TOKEN_INVALID')
    if (!isCsrfTokenFormat(session.csrfToken)) throw new Error('CSRF de sesión inconsistente.')
    if (!validateCsrfToken(req.get('X-CSRF-Token'), session.csrfToken)) return rejectRefresh(next, 403, 'CSRF_INVALID')

    req.refreshSession = session
    req.presentedRefreshHash = presentedHash
    return next()
  }
  router.post('/refresh', byIp, requireAllowedOrigin(validateOrigin), cookieParser(),
    sanitizeFailures(checkSession), bySession, sanitizeFailures(handleRefresh))
  return router
}
