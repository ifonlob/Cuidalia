export function createCsrfController({ recoverCsrf }) {
  if (typeof recoverCsrf !== 'function') {
    throw new TypeError('Falta la recuperación de CSRF.')
  }

  return async function getCsrf(req, res) {
    const result = await recoverCsrf(req.cookies?.refreshToken)

    if (result.status !== 'ok') {
      return res.status(401).json({
        error: {
          code: 'REFRESH_TOKEN_INVALID',
          message: 'No se pudo recuperar la sesión.',
        },
      })
    }

    return res.json({
      csrfToken: result.csrfToken,
      sessionId: result.sessionId,
    })
  }
}
