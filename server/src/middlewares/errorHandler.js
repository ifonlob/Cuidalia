const publicErrors = new Map([
  [400, { defaultCode: 'VALIDATION_ERROR', message: 'Revisa los datos de la petición.' }],
  [401, {
    codes: [
      'INVALID_CREDENTIALS', 'ACCESS_TOKEN_MISSING', 'ACCESS_TOKEN_INVALID', 'ACCESS_TOKEN_EXPIRED',
      'SESSION_INVALID', 'SESSION_EXPIRED', 'SESSION_REVOKED', 'REFRESH_TOKEN_INVALID',
      'REFRESH_TOKEN_REUSED', 'SESSION_ROTATION_LIMIT_REACHED',
    ],
    message: 'No se pudo autenticar la petición.',
    messages: { SESSION_ROTATION_LIMIT_REACHED: 'Tu sesión ha finalizado. Vuelve a iniciar sesión.' },
  }],
  [403, {
    codes: ['INSUFFICIENT_ROLE', 'CSRF_INVALID', 'ORIGIN_NOT_ALLOWED', 'CLIENT_HEADER_REQUIRED'],
    message: 'La petición no está permitida.',
  }],
  [404, { defaultCode: 'RESOURCE_NOT_FOUND', message: 'No se encontró el recurso.' }],
  [409, {
    codes: ['RESOURCE_STATE_CONFLICT', 'SESSION_MISMATCH'],
    message: 'La petición no se puede completar en el estado actual.',
  }],
  [503, { codes: ['SERVICE_UNAVAILABLE'], message: 'El servicio no está disponible. Inténtalo más tarde.' }],
])

const internalLogMessage = 'Error interno al procesar una petición.'

export function errorHandler(err, _req, res, next) {
  if (res.headersSent) {
    return next(new Error(internalLogMessage))
  }

  const publicError = publicErrors.get(err.status)
  const code = publicError?.defaultCode ?? (publicError?.codes?.includes(err.code) ? err.code : undefined)
  if (code) {
    return res.status(err.status).json({
      error: { code, message: publicError.messages?.[code] ?? publicError.message },
    })
  }

  console.error(internalLogMessage)
  return res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'No se pudo procesar la petición.' },
  })
}
