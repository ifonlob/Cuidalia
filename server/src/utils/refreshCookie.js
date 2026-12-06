export function setRefreshCookie(res, token, expiresAt, secure) {
  return res.cookie('refreshToken', token, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/api/auth',
    expires: expiresAt,
  })
}
