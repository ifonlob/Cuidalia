import { parseWorkersQuery } from '../validation/workers.js'

export function validateWorkersQuery(req, res, next) {
  const result = parseWorkersQuery(req.query)

  if (!result.success) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Revisa los filtros del directorio.',
        details: result.details,
      },
    })
  }

  req.workersQuery = result.data
  return next()
}
