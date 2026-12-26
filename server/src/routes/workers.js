import { Router } from 'express'

import { createGetWorkerController, createListWorkersController } from '../controllers/workers.js'
import { requireRole } from '../middlewares/requireRole.js'
import { validateWorkersQuery } from '../middlewares/validateWorkersQuery.js'

export function createWorkersRouter({ authenticate, listWorkers, findWorkerByIdForCompany }) {
  if (typeof authenticate !== 'function') {
    throw new TypeError('Falta authenticate para montar /workers.')
  }

  const listController = createListWorkersController({ listWorkers })
  const getController = createGetWorkerController({ findWorkerByIdForCompany })
  const router = Router()

  router.get('/', authenticate, requireRole('coordinador'), validateWorkersQuery, listController)
  router.get('/:id', authenticate, requireRole('coordinador'), getController)

  return router
}
