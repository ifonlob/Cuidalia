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
