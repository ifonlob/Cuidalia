import { createRequestRateLimit } from './requestRateLimit.js'

export function createRefreshRateLimits({ ipLimit = 60, sessionLimit = 10, windowMs = 60_000 } = {}) {
  return {
    byIp: createRequestRateLimit({ limit: ipLimit, windowMs }),
    bySession: createRequestRateLimit({
      limit: sessionLimit,
      windowMs,
      keyGenerator: (req) => String(req.refreshSession._id).toLowerCase(),
    }),
  }
}
