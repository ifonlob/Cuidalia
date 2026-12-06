import jwt from 'jsonwebtoken'

import { ACCESS_TOKEN_POLICY } from '../config/jwt.js'
import { isAccessTokenId } from './isAccessTokenId.js'

export function issueAccessToken({ userId, sessionId, expiresAt }, { secret }) {
  if (!isAccessTokenId(userId) || !isAccessTokenId(sessionId)) {
    throw new TypeError('Los identificadores del access deben ser ObjectId en formato string.')
  }
  if (!(expiresAt instanceof Date) || !Number.isFinite(expiresAt.getTime())) {
    throw new TypeError('La fecha de caducidad de sesión debe ser válida.')
  }

  const iat = Math.floor(Date.now() / 1000)
  const exp = Math.min(iat + ACCESS_TOKEN_POLICY.maxAccessLifetimeSeconds, Math.floor(expiresAt.getTime() / 1000))
  if (exp <= iat) {
    throw new RangeError('La sesión no tiene vigencia suficiente para emitir un access.')
  }

  return jwt.sign({ sub: userId, sid: sessionId, iat, exp }, secret, {
    algorithm: ACCESS_TOKEN_POLICY.algorithm,
    issuer: ACCESS_TOKEN_POLICY.issuer,
    audience: ACCESS_TOKEN_POLICY.audience,
  })
}
