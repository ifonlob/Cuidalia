import cookieParser from 'cookie-parser'
import { json, Router } from 'express'
import { mongo } from 'mongoose'

import { createLogoutController } from '../controllers/logout.js'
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
  if (res.headersSent) return next(new Error('Error interno al cerrar la sesión.'))
  if (error instanceof mongo.MongoNetworkError) {
    return res.status(503).json({ error: { code: 'SERVICE_UNAVAILABLE', message: 'No se pudo comprobar el cierre. Inténtalo más tarde.' } })
  }
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'No se pudo procesar la petición.' } })
}

export function createLogoutRouter(dependencies) {
  for (const name of ['findSessionByRefreshHash', 'revokeSession', 'validateCsrf', 'validateOrigin']) {
    if (typeof dependencies?.[name] !== 'function') throw new TypeError(`Falta la dependencia de logout: ${name}.`)
  }
  const router = Router()
  router.post('/logout', async (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (await dependencies.validateOrigin(req.get('Origin')) !== true) {
      return res.status(403).json({ error: { code: 'ORIGIN_NOT_ALLOWED', message: 'El origen no está permitido.' } })
    }
    return next()
  }, validateBody, cookieParser(), createLogoutController(dependencies), handleLogoutError)
  return router
}
