import { json, Router } from 'express'
import { mongo } from 'mongoose'

import { createLoginController, rejectLoginInput } from '../controllers/login.js'
import { createLoginEmailGuard } from '../middlewares/loginEmailGuard.js'
import { createLoginIpRateLimit } from '../middlewares/loginRateLimit.js'
import { requireAllowedOrigin } from '../middlewares/requireAllowedOrigin.js'
import { createRequireClientHeader } from '../middlewares/requireClientHeader.js'
import { createLoginFailureLimiter } from '../services/loginFailures.js'
import { parseLogin } from '../validation/login.js'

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
    if (error) return next(error)
    const parsed = parseLogin(req.body)
    if (!parsed.success) return rejectLoginInput(res)
    req.body = parsed.data
    return next()
  })
}

function handleLoginError(error, _req, res, next) {
  if (res.headersSent) return next(new Error('Error interno al procesar el login.'))
  if (error instanceof mongo.MongoNetworkError || error instanceof mongo.MongoNotConnectedError) {
    return res.status(503).json({ error: { code: 'SERVICE_UNAVAILABLE', message: 'No se pudo iniciar sesión. Inténtalo más tarde.' } })
  }
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'No se pudo procesar la petición.' } })
}

export function createAuthRouter({ validateOrigin, ...dependencies }) {
  const router = Router()
  const failureLimiter = createLoginFailureLimiter()
  router.post('/login', createLoginIpRateLimit(), requireAllowedOrigin(validateOrigin), createRequireClientHeader(),
    prepareLogin, createLoginEmailGuard({ failureLimiter }), createLoginController({ ...dependencies, failureLimiter }),
    handleLoginError)
  return router
}
