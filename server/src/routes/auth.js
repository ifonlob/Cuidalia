import { json, Router } from 'express'
import { mongo } from 'mongoose'

import { createLoginController, rejectLoginInput } from '../controllers/login.js'

const parseJson = json({ limit: '4kb' })
const invalidBodyErrors = new Set([
  'entity.parse.failed', 'entity.too.large', 'request.size.invalid',
  'charset.unsupported', 'encoding.unsupported',
])

function prepareLogin(req, res, next) {
  res.set('Cache-Control', 'no-store')
  if (!req.is('application/json')) return rejectLoginInput(res)
  return parseJson(req, res, (error) => {
    if (invalidBodyErrors.has(error?.type)) return rejectLoginInput(res)
    return next(error)
  })
}

function handleLoginError(error, _req, res, next) {
  if (res.headersSent) return next(new Error('Error interno al procesar el login.'))
  if (error instanceof mongo.MongoNetworkError) {
    return res.status(503).json({ error: { code: 'SERVICE_UNAVAILABLE', message: 'No se pudo iniciar sesión. Inténtalo más tarde.' } })
  }
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'No se pudo procesar la petición.' } })
}

export function createAuthRouter(dependencies) {
  const router = Router()
  router.post('/login', prepareLogin, createLoginController(dependencies), handleLoginError)
  return router
}
