import jwt from 'jsonwebtoken'

import { ACCESS_TOKEN_ALGORITHM } from '../config/jwt.js'
import { isAccessTokenId } from './isAccessTokenId.js'

export function issueAccessToken({ userId, sessionId, expiresAt }, config) {
  if (!isAccessTokenId(userId) || !isAccessTokenId(sessionId)) {
    throw new TypeError('Los identificadores del access deben ser ObjectId en formato string.')
  }
  if (!(expiresAt instanceof Date) || !Number.isFinite(expiresAt.getTime())) {
    throw new TypeError('La fecha de caducidad de sesión debe ser válida.')
  }

  const iat = Math.floor(Date.now() / 1000)
  const exp = Math.min(iat + config.maxAccessLifetimeSeconds, Math.floor(expiresAt.getTime() / 1000))
  if (exp <= iat) {
    throw new RangeError('La sesión no tiene vigencia suficiente para emitir un access.')
  }

  return jwt.sign({ sub: userId, sid: sessionId, iat, exp }, config.secret, {
    algorithm: ACCESS_TOKEN_ALGORITHM,
    issuer: config.issuer,
    audience: config.audience,
  })
}
