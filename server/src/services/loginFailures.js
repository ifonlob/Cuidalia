const MAX_ENTRIES = 10_000

export function createLoginFailureLimiter({
  maxFailures = 10,
  windowMs = 15 * 60 * 1000,
  now = Date.now,
} = {}) {
  if (!Number.isInteger(maxFailures) || maxFailures < 1) {
    throw new RangeError('maxFailures debe ser un entero positivo.')
  }
  if (!Number.isInteger(windowMs) || windowMs < 1) {
    throw new RangeError('windowMs debe ser un entero positivo.')
  }

  const entries = new Map()

  function readEntry(key) {
    const entry = entries.get(key)
    if (!entry) return null
    if (entry.resetAt <= now()) {
      entries.delete(key)
      return null
    }
    return entry
  }

  return {
    check(key) {
      if (typeof key !== 'string' || key.length === 0) {
        return { allowed: true, retryAfterSeconds: 0 }
      }

      const entry = readEntry(key)
      if (!entry || entry.count < maxFailures) {
        return { allowed: true, retryAfterSeconds: 0 }
      }

      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now()) / 1000)),
      }
    },

    recordFailure(key) {
      if (typeof key !== 'string' || key.length === 0) return

      const entry = readEntry(key)
      if (!entry) {
        // Tope de memoria: los identificadores inventados no pueden crecer
        // sin límite; se expulsa la entrada más antigua al crear una nueva.
        while (entries.size >= MAX_ENTRIES) {
          entries.delete(entries.keys().next().value)
        }
        entries.set(key, { count: 1, resetAt: now() + windowMs })
        return
      }

      entry.count += 1
    },

    reset(key) {
      if (typeof key === 'string' && key.length > 0) entries.delete(key)
    },
  }
}
