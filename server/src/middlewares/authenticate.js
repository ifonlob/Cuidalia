import { mongo, Types } from 'mongoose'

import { loadJwtConfig } from '../config/jwt.js'
import { verifyAccessToken } from '../utils/verifyAccessToken.js'

function reject(res, code, message, status = 401) {
  return res.status(status).json({ error: { code, message } })
}

export function createAuthenticate({ findSessionById, findUserById, config = loadJwtConfig() }) {
  return async function authenticate(req, res, next) {
    res.set('Cache-Control', 'no-store')
    const authorization = req.get('Authorization')
    if (authorization === undefined) {
      return reject(res, 'ACCESS_TOKEN_MISSING', 'Falta el token de acceso.')
    }

    const bearer = /^Bearer +(\S+)$/i.exec(authorization)
    const claims = bearer && verifyAccessToken(bearer[1], config)
    if (!claims) {
      return reject(res, 'ACCESS_TOKEN_INVALID', 'El token de acceso no es válido.')
    }

    const userId = new Types.ObjectId(claims.sub)
    const sessionId = new Types.ObjectId(claims.sid)
    let user
    let sessionExpiresAt
    try {
      const session = await findSessionById(sessionId)
      if (!session || !userId.equals(session.userId)) {
        return reject(res, 'SESSION_INVALID', 'La sesión no es válida.')
      }
      const { expiresAt } = session
      sessionExpiresAt = expiresAt instanceof Date ? expiresAt.getTime() : NaN
      if (!Number.isFinite(sessionExpiresAt)) {
        return next(new Error('Fecha de caducidad de sesión inválida.'))
      }
      if (sessionExpiresAt <= Date.now()) {
        return reject(res, 'SESSION_EXPIRED', 'La sesión ha caducado.')
      }
      if (session.revokedAt !== null) {
        return reject(res, 'SESSION_REVOKED', 'La sesión se ha cerrado.')
      }

      user = await findUserById(userId)
    } catch (error) {
      if (!(error instanceof mongo.MongoNetworkError || error instanceof mongo.MongoNotConnectedError)) {
        return next(new Error('Fallo inesperado de persistencia.'))
      }
      return reject(res, 'SERVICE_UNAVAILABLE', 'No se pudo comprobar la sesión. Inténtalo más tarde.', 503)
    }

    // La lectura del usuario puede haber cruzado el vencimiento de la sesión.
    const evaluatedAt = Date.now()
    if (sessionExpiresAt <= evaluatedAt) {
      return reject(res, 'SESSION_EXPIRED', 'La sesión ha caducado.')
    }
    if (user?.isActive !== true) {
      return reject(res, 'SESSION_INVALID', 'La sesión no es válida.')
    }
    if (claims.exp <= Math.floor(evaluatedAt / 1000)) {
      return reject(res, 'ACCESS_TOKEN_EXPIRED', 'El token de acceso ha caducado.')
    }

    req.user = {
      id: userId.toHexString(),
      name: user.name,
      email: user.email,
      role: user.role,
      companyId: user.companyId.toString(),
    }
    req.auth = { sessionId: sessionId.toHexString() }
    return next()
  }
}
