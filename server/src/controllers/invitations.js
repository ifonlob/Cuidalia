import { mongo } from 'mongoose'

import { issueInvitation } from '../services/invitations.js'
import { sendRateLimitExceeded } from '../utils/rateLimitResponse.js'

const INTERNAL_MESSAGE = 'Error interno al procesar la petición.'

function reject(res, status, code, message) {
  return res.status(status).json({ error: { code, message } })
}

export function handleInvitationError(error, _req, res, next) {
  if (res.headersSent) return next(new Error('Error interno al procesar la invitación.'))
  if (error instanceof mongo.MongoNetworkError || error instanceof mongo.MongoNotConnectedError) {
    return reject(res, 503, 'SERVICE_UNAVAILABLE', 'El servicio no está disponible. Inténtalo más tarde.')
  }
  if (error.code === 'REFERENCE_NOT_FOUND') {
    return reject(res, 404, 'RESOURCE_NOT_FOUND', 'No se encontró el recurso.')
  }
  if (error.code === 'INVALID_INVITATION_STATE') {
    return reject(res, 409, 'RESOURCE_STATE_CONFLICT', 'La petición no se puede completar en el estado actual.')
  }
  if (error.code === 'INVITATION_INVALID') {
    return reject(res, 400, 'INVITATION_INVALID', 'El enlace de activación no es válido.')
  }
  if (error.code === 'INVALID_PASSWORD_POLICY') {
    return reject(res, 400, 'VALIDATION_ERROR', 'Revisa los datos introducidos.')
  }
  console.error('Error interno al procesar una invitación.')
  return reject(res, 500, 'INTERNAL_ERROR', INTERNAL_MESSAGE)
}

export function createIssueInvitationController({ publicOrigin, issue = issueInvitation }) {
  if (typeof publicOrigin !== 'string' || publicOrigin.length === 0) {
    throw new TypeError('Falta el origen público para emitir invitaciones.')
  }
  return async function postInvitation(req, res, next) {
    try {
      const { userId, token, expiresAt } = await issue({
        companyId: req.user.companyId,
        userId: req.body.userId,
      })
      const activationUrl = `${publicOrigin}/activar#u=${userId}&t=${token}`
      return res.status(200).json({ activationUrl, expiresAt })
    } catch (error) {
      return next(error)
    }
  }
}

export function createActivateInvitationController({ activate, failureLimiter }) {
  return async function postActivate(req, res, next) {
    const { userId } = req.body
    const gate = failureLimiter.check(userId)
    if (!gate.allowed) {
      return sendRateLimitExceeded(res, gate.retryAfterSeconds)
    }
    try {
      await activate(req.body)
    } catch (error) {
      // Se registra cualquier fallo bien formado, exista o no la cuenta:
      // registrar solo cuentas reales permitiría enumerarlas por el 429.
      // El mapa está acotado (loginFailures) y la IP limita el volumen.
      if (error.code === 'INVITATION_INVALID') {
        failureLimiter.recordFailure(userId)
      }
      return next(error)
    }
    failureLimiter.reset(userId)
    return res.status(204).end()
  }
}
