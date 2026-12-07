import { createLogout } from '../services/logout.js'
import { clearRefreshCookie } from '../utils/refreshCookie.js'

export function createLogoutController({ secure, ...dependencies }) {
  const logout = createLogout(dependencies)
  return async function postLogout(req, res) {
    const result = await logout({
      sessionId: req.body.sessionId,
      refreshToken: req.cookies.refreshToken,
      csrfToken: req.get('X-CSRF-Token'),
    })
    if (result.kind === 'mismatch') {
      return res.status(409).json({ error: { code: 'SESSION_MISMATCH', message: 'La petición no corresponde a la sesión actual.' } })
    }
    if (result.kind === 'csrf_invalid') {
      return res.status(403).json({ error: { code: 'CSRF_INVALID', message: 'La petición no está permitida.' } })
    }
    clearRefreshCookie(res, secure)
    return res.status(204).end()
  }
}
