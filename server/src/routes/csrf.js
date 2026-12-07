import cookieParser from 'cookie-parser'
import { Router } from 'express'
import { mongo } from 'mongoose'

import { createCsrfController } from '../controllers/csrf.js'
import { createCsrfRecovery } from '../services/csrfRecovery.js'

function handleCsrfError(error, _req, res, next) {
  if (res.headersSent) {
    return next(new Error('Error interno al recuperar el CSRF.'))
  }

  if (error instanceof mongo.MongoNetworkError) {
    return res.status(503).json({
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'No se pudo comprobar la sesión. Inténtalo más tarde.',
      },
    })
  }

  console.error('Error interno al recuperar el CSRF.')
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'No se pudo procesar la petición.',
    },
  })
}

export function createCsrfRouter({ findSessionByRefreshHash, findUserById, now }) {
  if (typeof findSessionByRefreshHash !== 'function') {
    throw new TypeError('Falta findSessionByRefreshHash para montar /csrf.')
  }
  if (typeof findUserById !== 'function') {
    throw new TypeError('Falta findUserById para montar /csrf.')
  }

  const recoverCsrf = createCsrfRecovery({ findSessionByRefreshHash, findUserById, now })
  const controller = createCsrfController({ recoverCsrf })
  const router = Router()

  router.get(
    '/csrf',
    cookieParser(),
    (_req, res, next) => {
      res.set('Cache-Control', 'no-store')
      next()
    },
    controller,
    handleCsrfError,
  )

  return router
}
