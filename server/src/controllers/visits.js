import { mongo } from 'mongoose'

function toVisitDto(visit) {
  return {
    id: String(visit._id),
    startAt: visit.startAt.toISOString(),
    endAt: visit.endAt.toISOString(),
    assistedPerson: visit.assistedPerson ? { name: visit.assistedPerson.name } : null,
    caregiver: visit.caregiver
      ? { id: String(visit.caregiver._id), name: visit.caregiver.name }
      : null,
    status: visit.status,
  }
}

export function createListVisitsController({ listVisitsByCompanyInPeriod }) {
  if (typeof listVisitsByCompanyInPeriod !== 'function') {
    throw new TypeError('Falta listVisitsByCompanyInPeriod para listar visitas.')
  }

  return async function listVisits(req, res, next) {
    try {
      const visits = await listVisitsByCompanyInPeriod(
        req.user.companyId,
        req.visitsPeriod.from,
        req.visitsPeriod.to,
      )
      return res.json({ visits: visits.map(toVisitDto) })
    } catch (error) {
      if (
        error instanceof mongo.MongoNetworkError ||
        error instanceof mongo.MongoNotConnectedError
      ) {
        return res.status(503).json({
          error: {
            code: 'SERVICE_UNAVAILABLE',
            message: 'El servicio no está disponible. Inténtalo más tarde.',
          },
        })
      }
      return next(error)
    }
  }
}
