const refreshCookieName = 'refreshToken'

function refreshCookieScope(secure = process.env.NODE_ENV === 'production') {
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/api/auth',
  }
}

export function setRefreshCookie(res, token, expiresAt, secure) {
  return res.cookie(refreshCookieName, token, { ...refreshCookieScope(secure), expires: expiresAt })
}

export function clearRefreshCookie(res, secure) {
  return res.clearCookie(refreshCookieName, refreshCookieScope(secure))
}
