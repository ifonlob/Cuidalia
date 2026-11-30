import express from 'express'

import { errorHandler } from './middlewares/errorHandler.js'
import { notFound } from './middlewares/notFound.js'
import healthRouter from './routes/health.js'

const app = express()

app.disable('x-powered-by')
app.use('/api', healthRouter)
app.use(notFound)
app.use(errorHandler)

export default app
