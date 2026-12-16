import { parseVisitsPeriod } from '../validation/visits.js'

export function validateVisitsPeriod(req, res, next) {
  const result = parseVisitsPeriod(req.query)

  if (!result.success) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Revisa el periodo seleccionado.',
        details: result.details,
      },
    })
  }

  req.visitsPeriod = result.data
  return next()
}
