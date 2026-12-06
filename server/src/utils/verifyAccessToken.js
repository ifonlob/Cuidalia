import jwt from 'jsonwebtoken'

import { ACCESS_TOKEN_ALGORITHM } from '../config/jwt.js'
import { isAccessTokenId } from './isAccessTokenId.js'

export function verifyAccessToken(token, config) {
  let claims
  try {
    claims = jwt.verify(token, config.secret, {
      algorithms: [ACCESS_TOKEN_ALGORITHM],
      issuer: config.issuer,
      audience: config.audience,
      // La sesión y el usuario tienen precedencia sobre la caducidad del access.
      ignoreExpiration: true,
    })
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) return null
    throw error
  }

  if (!claims || typeof claims !== 'object') return null

  const { sub, sid, iat, exp } = claims
  if (
    !isAccessTokenId(sub) || !isAccessTokenId(sid) ||
    !Number.isSafeInteger(iat) || iat <= 0 ||
    !Number.isSafeInteger(exp) || exp <= iat ||
    exp - iat > config.maxAccessLifetimeSeconds
  ) return null

  return { sub, sid, exp }
}
