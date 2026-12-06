import { createLogin } from '../services/login.js'
import { setRefreshCookie } from '../utils/refreshCookie.js'
import { parseLogin } from '../validation/login.js'

export function rejectLoginInput(res) {
  return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Revisa los datos introducidos.' } })
}

export function createLoginController({ secure = process.env.NODE_ENV === 'production', ...dependencies }) {
  const login = createLogin(dependencies)
  return async function postLogin(req, res) {
    const parsed = parseLogin(req.body)
    if (!parsed.success) return rejectLoginInput(res)

    const result = await login(parsed.data)
    if (!result) {
      return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Email o contraseña incorrectos.' } })
    }

    const { accessToken, csrfToken, sessionId, user, refreshToken, expiresAt } = result
    setRefreshCookie(res, refreshToken, expiresAt, secure)
    return res.json({ accessToken, csrfToken, sessionId, user })
  }
}
