export function sendRateLimitExceeded(res, retryAfterSeconds) {
  const seconds = Math.max(1, Math.ceil(Number(retryAfterSeconds) || 0))

  res.set('Cache-Control', 'no-store')
  res.set('Retry-After', String(seconds))

  return res.status(429).json({
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Demasiados intentos. Inténtalo más tarde.',
    },
  })
}
