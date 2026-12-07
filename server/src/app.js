import express from 'express'

import { getMe } from './controllers/me.js'
import { createAuthenticate } from './middlewares/authenticate.js'
import { errorHandler } from './middlewares/errorHandler.js'
import { notFound } from './middlewares/notFound.js'
import { createValidateOrigin } from './middlewares/requireAllowedOrigin.js'
import { createAuthRouter } from './routes/auth.js'
import { createCsrfRouter } from './routes/csrf.js'
import healthRouter from './routes/health.js'
import { createSession, findSessionById, findSessionByRefreshHash } from './services/sessions.js'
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
    app.get('/api/auth/me', createAuthenticate({ config: jwtConfig, findSessionById, findUserById }), getMe)
  }
  app.use(notFound)
  app.use(errorHandler)
  return app
}

export default createApp()
