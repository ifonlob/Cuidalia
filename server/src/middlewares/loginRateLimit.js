import { rateLimit } from 'express-rate-limit'

import { sendRateLimitExceeded } from '../utils/rateLimitResponse.js'

function assertPositiveInteger(value, name) {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${name} debe ser un entero positivo.`)
  }
}

export function createLoginIpRateLimit({ limit = 50, windowMs = 15 * 60 * 1000 } = {}) {
  assertPositiveInteger(limit, 'limit')
  assertPositiveInteger(windowMs, 'windowMs')

  const limiter = rateLimit({
    limit,
    windowMs,
    standardHeaders: false,
    legacyHeaders: false,
    handler(req, res) {
      const resetTime = req.rateLimit?.resetTime
      const resetAt = resetTime instanceof Date ? resetTime.getTime() : Date.now() + windowMs
      return sendRateLimitExceeded(res, Math.ceil((resetAt - Date.now()) / 1000))
    },
  })

  return function loginIpRateLimit(req, res, next) {
    res.set('Cache-Control', 'no-store')
    return limiter(req, res, next)
  }
}
