import express from 'express'

import { getMe } from './controllers/me.js'
import { createAuthenticate } from './middlewares/authenticate.js'
import { errorHandler } from './middlewares/errorHandler.js'
import { notFound } from './middlewares/notFound.js'
import { createValidateOrigin } from './middlewares/requireAllowedOrigin.js'
import { createAuthRouter } from './routes/auth.js'
import { createCsrfRouter } from './routes/csrf.js'
import healthRouter from './routes/health.js'
import { createLogoutRouter } from './routes/logout.js'
import { createSession, findSessionById, findSessionByRefreshHash, revokeSession } from './services/sessions.js'
import { findUserById, findUserForLogin } from './services/users.js'
import { validateCsrfToken } from './utils/csrfToken.js'

export function createApp({ securityConfig, jwtConfig } = {}) {
  const app = express()

  app.disable('x-powered-by')
  app.use('/api', healthRouter)
  app.use('/api/auth', createCsrfRouter({ findSessionByRefreshHash, findUserById }))
  if (securityConfig && jwtConfig) {
    app.set('trust proxy', securityConfig.trustProxy)
    const validateOrigin = createValidateOrigin(securityConfig.publicOrigin)
    app.use('/api/auth', createAuthRouter({
      config: jwtConfig, findUserForLogin, createSession,
      validateOrigin,
    }))
    app.get('/api/auth/me', createAuthenticate({ config: jwtConfig, findSessionById, findUserById }), getMe)
    app.use('/api/auth', createLogoutRouter({
      findSessionByRefreshHash, revokeSession, validateOrigin, validateCsrf: validateCsrfToken,
    }))
  }
  app.use(notFound)
  app.use(errorHandler)
  return app
}

export default createApp()
