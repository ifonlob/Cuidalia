import { json, Router } from 'express'
import { mongo } from 'mongoose'

import {
  createActivateInvitationController,
  createIssueInvitationController,
  handleInvitationError,
} from '../controllers/invitations.js'
import { createLoginIpRateLimit } from '../middlewares/loginRateLimit.js'
import { requireAllowedOrigin } from '../middlewares/requireAllowedOrigin.js'
import { createRequireClientHeader } from '../middlewares/requireClientHeader.js'
import { requireRole } from '../middlewares/requireRole.js'
import { activateInvitation, issueInvitation } from '../services/invitations.js'
import { createLoginFailureLimiter } from '../services/loginFailures.js'
import {
  parseActivateInvitation,
  parseIssueInvitation,
} from '../validation/invitations.js'

const parseJson = json({ limit: '4kb' })
const invalidBodyErrors = new Set([
  'entity.parse.failed', 'entity.too.large', 'request.size.invalid',
  'charset.unsupported', 'encoding.unsupported',
])

function rejectInput(res) {
  return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Revisa los datos introducidos.' } })
}

function prepareBody(parse) {
  return function prepare(req, res, next) {
    res.set('Cache-Control', 'no-store')
    if (!req.is('application/json')) return rejectInput(res)
    return parseJson(req, res, (error) => {
      if (invalidBodyErrors.has(error?.type)) return rejectInput(res)
      if (error) return next(error)
      const parsed = parse(req.body)
      if (!parsed.success) return rejectInput(res)
      req.body = parsed.data
      return next()
    })
  }
}

function handleRouteError(error, _req, res, next) {
  if (error instanceof mongo.MongoNetworkError || error instanceof mongo.MongoNotConnectedError) {
    return res.status(503).json({
      error: { code: 'SERVICE_UNAVAILABLE', message: 'El servicio no está disponible. Inténtalo más tarde.' },
    })
  }
  return handleInvitationError(error, _req, res, next)
}

export function createInvitationsRouter({
  validateOrigin,
  publicOrigin,
  authenticate,
  issue = issueInvitation,
  activate = activateInvitation,
  failureLimiter = createLoginFailureLimiter(),
}) {
  if (typeof authenticate !== 'function') {
    throw new TypeError('Falta authenticate para montar /invitations.')
  }
  const router = Router()
  const ipLimit = createLoginIpRateLimit()
  const requireOrigin = requireAllowedOrigin(validateOrigin)
  const requireClientHeader = createRequireClientHeader()

  router.post(
    '/invitations',
    ipLimit,
    authenticate,
    requireRole('coordinador'),
    requireOrigin,
    requireClientHeader,
    prepareBody(parseIssueInvitation),
    createIssueInvitationController({ publicOrigin, issue }),
    handleRouteError,
  )

  router.post(
    '/activate',
    ipLimit,
    requireOrigin,
    requireClientHeader,
    prepareBody(parseActivateInvitation),
    createActivateInvitationController({ activate, failureLimiter }),
    handleRouteError,
  )

  return router
}
