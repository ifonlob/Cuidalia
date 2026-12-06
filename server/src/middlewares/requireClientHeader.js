export function createRequireClientHeader(expectedValue = 'web') {
  if (typeof expectedValue !== 'string' || expectedValue.length === 0) {
    throw new TypeError('La cabecera de cliente esperada no es válida.')
  }

  return function requireClientHeader(req, res, next) {
    res.set('Cache-Control', 'no-store')

    if (req.get('X-Cuidalia-Client') !== expectedValue) {
      return res.status(403).json({
        error: { code: 'CLIENT_HEADER_REQUIRED', message: 'La petición no procede del cliente web autorizado.' },
      })
    }

    return next()
  }
}
