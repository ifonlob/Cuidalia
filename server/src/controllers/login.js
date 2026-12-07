import { createLogin } from '../services/login.js'
import { setRefreshCookie } from '../utils/refreshCookie.js'

export function rejectLoginInput(res) {
  return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Revisa los datos introducidos.' } })
}

export function createLoginController({ failureLimiter, secure = process.env.NODE_ENV === 'production', ...dependencies }) {
  const login = createLogin(dependencies)
  return async function postLogin(req, res) {
    const result = await login(req.body)
    if (!result) {
      failureLimiter.recordFailure(req.loginFailureKey)
      return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Email o contraseña incorrectos.' } })
    }

    const { accessToken, csrfToken, sessionId, user, refreshToken, expiresAt } = result
    setRefreshCookie(res, refreshToken, expiresAt, secure)
    failureLimiter.reset(req.loginFailureKey)
    return res.json({ accessToken, csrfToken, sessionId, user })
  }
}
