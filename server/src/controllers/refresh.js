import { createRefresh } from '../services/refresh.js'
import { setRefreshCookie } from '../utils/refreshCookie.js'

export function createRefreshController({ secure, ...dependencies }) {
  const refresh = createRefresh(dependencies)
  return async function postRefresh(req, res, next) {
    const result = await refresh(req.refreshSession, req.presentedRefreshHash)
    if (result.code) {
      return next(Object.assign(new Error('Renovación no autorizada.'), { status: 401, code: result.code }))
    }
    setRefreshCookie(res, result.refreshToken, result.expiresAt, secure)
    return res.json({ accessToken: result.accessToken })
  }
}
