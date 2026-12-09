import { rateLimit } from 'express-rate-limit'

import { sendRateLimitExceeded } from '../utils/rateLimitResponse.js'

export function createRequestRateLimit({ limit, windowMs, keyGenerator }) {
  const limiter = rateLimit({
    limit, windowMs,
    ...(keyGenerator && { keyGenerator }),
    standardHeaders: false,
    legacyHeaders: false,
    handler(req, res) {
      const resetTime = req.rateLimit?.resetTime
      const resetAt = resetTime instanceof Date ? resetTime.getTime() : Date.now() + windowMs
      return sendRateLimitExceeded(res, (resetAt - Date.now()) / 1000)
    },
  })

  return function limitRequest(req, res, next) {
    res.set('Cache-Control', 'no-store')
    return limiter(req, res, next)
  }
}
