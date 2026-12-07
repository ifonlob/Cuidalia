import cookieParser from 'cookie-parser'
import { json, Router } from 'express'
import { mongo } from 'mongoose'

import { createLogoutController } from '../controllers/logout.js'
import { requireAllowedOrigin } from '../middlewares/requireAllowedOrigin.js'
import { parseLogout } from '../validation/logout.js'

const parseJson = json({ limit: '1kb' })
const invalidBodyErrors = new Set([
  'entity.parse.failed', 'entity.too.large', 'request.size.invalid',
  'charset.unsupported', 'encoding.unsupported',
])

function rejectInput(res) {
  return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Revisa los datos introducidos.' } })
}

function validateBody(req, res, next) {
  if (!req.is('application/json')) return rejectInput(res)
  return parseJson(req, res, (error) => {
    if (invalidBodyErrors.has(error?.type)) return rejectInput(res)
    if (error) return next(error)
    const parsed = parseLogout(req.body)
    if (!parsed.success) return rejectInput(res)
    req.body = parsed.data
    return next()
  })
}

function handleLogoutError(error, _req, res, next) {
  const safeError = new Error('Error interno al cerrar la sesión.')
  if (error instanceof mongo.MongoNetworkError || error instanceof mongo.MongoNotConnectedError) {
    return next(Object.assign(safeError, { status: 503, code: 'SERVICE_UNAVAILABLE' }))
  }
  return next(safeError)
}

export function createLogoutRouter(dependencies) {
  for (const name of ['findSessionByRefreshHash', 'revokeSession', 'validateCsrf', 'validateOrigin']) {
    if (typeof dependencies?.[name] !== 'function') throw new TypeError(`Falta la dependencia de logout: ${name}.`)
  }
  const router = Router()
  router.post('/logout', requireAllowedOrigin(dependencies.validateOrigin), validateBody, cookieParser(),
    createLogoutController(dependencies), handleLogoutError)
  return router
}
