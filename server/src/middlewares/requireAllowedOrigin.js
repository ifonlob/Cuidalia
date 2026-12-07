function normalizeOrigin(value) {
  if (typeof value !== 'string' || value.trim() !== value) return null

  let url
  try {
    url = new URL(value)
  } catch {
    return null
  }

  if (!['http:', 'https:'].includes(url.protocol)) return null
  if (url.username || url.password) return null
  if (url.pathname !== '/' || url.search.length > 0 || url.hash.length > 0) return null

  return url.origin
}

export function createValidateOrigin(publicOrigin) {
  const allowedOrigin = normalizeOrigin(publicOrigin)
  if (allowedOrigin === null) {
    throw new Error('El origen público permitido no es válido.')
  }

  return function validateOrigin(origin) {
    return normalizeOrigin(origin) === allowedOrigin
  }
}

export function requireAllowedOrigin(validateOrigin) {
  if (typeof validateOrigin !== 'function') {
    throw new TypeError('requireAllowedOrigin necesita una función de validación.')
  }

  return async function allowedOriginMiddleware(req, res, next) {
    res.set('Cache-Control', 'no-store')

    const allowed = await validateOrigin(req.get('Origin'))
    if (allowed !== true) {
      return res.status(403).json({
        error: { code: 'ORIGIN_NOT_ALLOWED', message: 'El origen no está permitido.' },
      })
    }

    return next()
  }
}
