import express from 'express'

import { errorHandler } from './middlewares/errorHandler.js'
import { notFound } from './middlewares/notFound.js'
import { createValidateOrigin } from './middlewares/requireAllowedOrigin.js'
import { createAuthRouter } from './routes/auth.js'
import { createCsrfRouter } from './routes/csrf.js'
import healthRouter from './routes/health.js'
import { createSession, findSessionByRefreshHash } from './services/sessions.js'
import { findUserById, findUserForLogin } from './services/users.js'

export function createApp({ securityConfig, jwtConfig } = {}) {
  const app = express()

  app.disable('x-powered-by')
  app.use('/api', healthRouter)
  app.use('/api/auth', createCsrfRouter({ findSessionByRefreshHash, findUserById }))
  if (securityConfig && jwtConfig) {
    app.set('trust proxy', securityConfig.trustProxy)
    app.use('/api/auth', createAuthRouter({
      config: jwtConfig, findUserForLogin, createSession,
      validateOrigin: createValidateOrigin(securityConfig.publicOrigin),
    }))
  }
  app.use(notFound)
  app.use(errorHandler)
  return app
}

export default createApp()
