import { Router } from 'express'

import { createListVisitsController } from '../controllers/visits.js'
import { requireRole } from '../middlewares/requireRole.js'
import { validateVisitsPeriod } from '../middlewares/validateVisitsPeriod.js'

export function createVisitsRouter({ authenticate, listVisitsByCompanyInPeriod }) {
  if (typeof authenticate !== 'function') {
    throw new TypeError('Falta authenticate para montar /visits.')
  }

  const controller = createListVisitsController({ listVisitsByCompanyInPeriod })
  const router = Router()

  router.get('/', authenticate, requireRole('coordinador'), validateVisitsPeriod, controller)

  return router
}
