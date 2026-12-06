import jwt from 'jsonwebtoken'

import { ACCESS_TOKEN_POLICY } from '../config/jwt.js'
import { isAccessTokenId } from './isAccessTokenId.js'

export function verifyAccessToken(token, { secret }) {
  let claims
  try {
    claims = jwt.verify(token, secret, {
      algorithms: [ACCESS_TOKEN_POLICY.algorithm],
      issuer: ACCESS_TOKEN_POLICY.issuer,
      audience: ACCESS_TOKEN_POLICY.audience,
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
    claims.aud !== ACCESS_TOKEN_POLICY.audience ||
    !isAccessTokenId(sub) || !isAccessTokenId(sid) ||
    !Number.isSafeInteger(iat) || iat <= 0 ||
    !Number.isSafeInteger(exp) || exp <= iat ||
    exp - iat > ACCESS_TOKEN_POLICY.maxAccessLifetimeSeconds
  ) return null

  return { sub, sid, exp }
}
