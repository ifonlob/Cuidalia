import { createRequestRateLimit } from './requestRateLimit.js'

function assertPositiveInteger(value, name) {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${name} debe ser un entero positivo.`)
  }
}

export function createLoginIpRateLimit({ limit = 50, windowMs = 15 * 60 * 1000 } = {}) {
  assertPositiveInteger(limit, 'limit')
  assertPositiveInteger(windowMs, 'windowMs')

  return createRequestRateLimit({ limit, windowMs })
}
