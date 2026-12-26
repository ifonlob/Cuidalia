import { json, Router } from 'express'

import {
  createDeactivateWorkerController,
  createGetWorkerController,
  createListWorkersController,
  createUpdateWorkerController,
  createWorkerController,
} from '../controllers/workers.js'
import { requireRole } from '../middlewares/requireRole.js'
import { validateWorkersQuery } from '../middlewares/validateWorkersQuery.js'
import { parseCreateWorker, parseUpdateWorker } from '../validation/workers.js'

const parseJson = json({ limit: '4kb' })
const invalidBodyErrors = new Set([
  'entity.parse.failed', 'entity.too.large', 'request.size.invalid',
  'charset.unsupported', 'encoding.unsupported',
])

function rejectInput(res) {
  return res.status(400).json({
    error: { code: 'VALIDATION_ERROR', message: 'Revisa los datos introducidos.' },
  })
}

function prepareBody(parse) {
  return function prepare(req, res, next) {
    if (!req.is('application/json')) return rejectInput(res)
    return parseJson(req, res, (error) => {
      if (invalidBodyErrors.has(error?.type)) return rejectInput(res)
      if (error) return next(error)
      const parsed = parse(req.body)
      if (!parsed.success) return rejectInput(res)
      req.body = parsed.data
      return next()
    })
  }
}

export function createWorkersRouter({
  authenticate, listWorkers, findWorkerByIdForCompany, createWorker, updateWorkerName, deactivateWorker,
}) {
  if (typeof authenticate !== 'function') {
    throw new TypeError('Falta authenticate para montar /workers.')
  }

  const listController = createListWorkersController({ listWorkers })
  const getController = createGetWorkerController({ findWorkerByIdForCompany })
  const postController = createWorkerController({ createWorker })
  const patchController = createUpdateWorkerController({ updateWorkerName })
  const deactivateController = createDeactivateWorkerController({ deactivateWorker })
  const router = Router()

  router.get('/', authenticate, requireRole('coordinador'), validateWorkersQuery, listController)
  router.post('/', authenticate, requireRole('coordinador'), prepareBody(parseCreateWorker), postController)
  router.get('/:id', authenticate, requireRole('coordinador'), getController)
  router.patch('/:id', authenticate, requireRole('coordinador'), prepareBody(parseUpdateWorker), patchController)
  router.post('/:id/deactivate', authenticate, requireRole('coordinador'), deactivateController)

  return router
}
