import { mongo } from 'mongoose'

function isMongoUnavailable(error) {
  const selectionNetworkFailure = error instanceof mongo.MongoServerSelectionError &&
    error.cause instanceof mongo.MongoNetworkError
  return error instanceof mongo.MongoNetworkError ||
    error instanceof mongo.MongoNotConnectedError ||
    selectionNetworkFailure
}

export function handleWorkersError(error, res, next) {
  if (isMongoUnavailable(error)) {
    return res.status(503).json({
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'El servicio no está disponible. Inténtalo más tarde.',
      },
    })
  }
  return next(error)
}

export function createListWorkersController({ listWorkers }) {
  if (typeof listWorkers !== 'function') {
    throw new TypeError('Falta listWorkers para listar trabajadores.')
  }

  return async function listWorkersController(req, res, next) {
    try {
      const { workers, total } = await listWorkers(req.user.companyId, req.workersQuery)
      return res.json({ workers, total })
    } catch (error) {
      return handleWorkersError(error, res, next)
    }
  }
}

export function createWorkerController({ createWorker }) {
  if (typeof createWorker !== 'function') {
    throw new TypeError('Falta createWorker para dar de alta.')
  }

  return async function postWorker(req, res, next) {
    try {
      const worker = await createWorker({ companyId: req.user.companyId, ...req.body })
      return res.status(201).json({ worker })
    } catch (error) {
      if (error?.code === 'DUPLICATE_EMAIL') {
        return res.status(409).json({
          error: {
            code: 'RESOURCE_STATE_CONFLICT',
            message: 'La petición no se puede completar en el estado actual.',
          },
        })
      }
      return handleWorkersError(error, res, next)
    }
  }
}

export function createUpdateWorkerController({ updateWorkerName }) {
  if (typeof updateWorkerName !== 'function') {
    throw new TypeError('Falta updateWorkerName para editar.')
  }

  return async function patchWorker(req, res, next) {
    try {
      const worker = await updateWorkerName(req.user.companyId, req.params.id, req.body.name)
      if (!worker) {
        return res.status(404).json({
          error: { code: 'RESOURCE_NOT_FOUND', message: 'No se encontró el recurso.' },
        })
      }
      return res.json({ worker })
    } catch (error) {
      if (error?.code === 'WORKER_DEACTIVATED') {
        return res.status(409).json({
          error: {
            code: 'RESOURCE_STATE_CONFLICT',
            message: 'La petición no se puede completar en el estado actual.',
          },
        })
      }
      return handleWorkersError(error, res, next)
    }
  }
}

export function createDeactivateWorkerController({ deactivateWorker }) {
  if (typeof deactivateWorker !== 'function') {
    throw new TypeError('Falta deactivateWorker para desactivar.')
  }

  return async function postDeactivateWorker(req, res, next) {
    try {
      const worker = await deactivateWorker(req.user.companyId, req.params.id)
      if (!worker) {
        return res.status(404).json({
          error: { code: 'RESOURCE_NOT_FOUND', message: 'No se encontró el recurso.' },
        })
      }
      return res.json({ worker })
    } catch (error) {
      if (error?.code === 'WORKER_HAS_UNRESOLVED_VISITS') {
        return res.status(409).json({
          error: {
            code: 'RESOURCE_STATE_CONFLICT',
            message: error.message,
            details: error.details,
            totalBlockedVisits: error.totalBlockedVisits,
          },
        })
      }
      if (error?.code === 'WORKER_NOT_DEACTIVATABLE') {
        return res.status(409).json({
          error: {
            code: 'RESOURCE_STATE_CONFLICT',
            message: 'La petición no se puede completar en el estado actual.',
          },
        })
      }
      return handleWorkersError(error, res, next)
    }
  }
}

export function createGetWorkerController({ findWorkerByIdForCompany }) {
  if (typeof findWorkerByIdForCompany !== 'function') {
    throw new TypeError('Falta findWorkerByIdForCompany para el detalle.')
  }

  return async function getWorkerController(req, res, next) {
    try {
      const worker = await findWorkerByIdForCompany(req.user.companyId, req.params.id)
      if (!worker) {
        return res.status(404).json({
          error: { code: 'RESOURCE_NOT_FOUND', message: 'No se encontró el recurso.' },
        })
      }
      return res.json({ worker })
    } catch (error) {
      return handleWorkersError(error, res, next)
    }
  }
}
