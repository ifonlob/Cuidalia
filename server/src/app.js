import express from 'express'

import { errorHandler } from './middlewares/errorHandler.js'
import { notFound } from './middlewares/notFound.js'
import { createCsrfRouter } from './routes/csrf.js'
import healthRouter from './routes/health.js'
import { findSessionByRefreshHash } from './services/sessions.js'
import { findUserById } from './services/users.js'

const app = express()

app.disable('x-powered-by')
app.use('/api', healthRouter)
app.use('/api/auth', createCsrfRouter({ findSessionByRefreshHash, findUserById }))
app.use(notFound)
app.use(errorHandler)

export default app
