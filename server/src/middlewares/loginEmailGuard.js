import { normalizeEmail } from '../utils/normalizeEmail.js'
import { sendRateLimitExceeded } from '../utils/rateLimitResponse.js'

export function createLoginEmailGuard({ failureLimiter }) {
  if (!failureLimiter || typeof failureLimiter.check !== 'function') {
    throw new TypeError('El guard de email necesita un limitador de fallos.')
  }

  return function loginEmailGuard(req, res, next) {
    res.set('Cache-Control', 'no-store')

    const rawEmail = req.body?.email
    if (typeof rawEmail !== 'string') return next()

    const email = normalizeEmail(rawEmail)
    const result = failureLimiter.check(email)
    if (!result.allowed) {
      return sendRateLimitExceeded(res, result.retryAfterSeconds)
    }

    req.loginFailureKey = email
    return next()
  }
}
