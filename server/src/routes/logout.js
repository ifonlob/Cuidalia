import cookieParser from 'cookie-parser'
import { json, Router } from 'express'

import { createLogoutController } from '../controllers/logout.js'
import { requireAllowedOrigin } from '../middlewares/requireAllowedOrigin.js'
import { sanitizeAuthError } from '../utils/sanitizeAuthError.js'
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
  return next(sanitizeAuthError(error))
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
