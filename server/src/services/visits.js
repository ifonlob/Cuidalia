import AssistedPerson from '../models/AssistedPerson.js'
import User from '../models/User.js'
import Visit from '../models/Visit.js'

function referenceError(code, message) {
  const error = new Error(message)
  error.code = code
  return error
}

function toCreatedVisit(visit) {
  return {
    _id: visit._id,
    companyId: visit.companyId,
    assistedPersonId: visit.assistedPersonId,
    caregiverId: visit.caregiverId,
    startAt: visit.startAt,
    endAt: visit.endAt,
    status: visit.status,
    createdAt: visit.createdAt,
    updatedAt: visit.updatedAt,
  }
}

export async function createVisit(data) {
  const assistedPerson = await AssistedPerson.findById(data.assistedPersonId)
    .select('_id companyId')
    .lean()

  if (!assistedPerson) {
    throw referenceError(
      'REFERENCE_NOT_FOUND',
      'La persona atendida de la visita no existe.',
    )
  }

  const caregiver = await User.findById(data.caregiverId)
    .select('_id companyId role isActive')
    .lean()

  if (!caregiver) {
    throw referenceError(
      'REFERENCE_NOT_FOUND',
      'El cuidador de la visita no existe.',
    )
  }

  if (
    !assistedPerson.companyId.equals(data.companyId) ||
    !caregiver.companyId.equals(data.companyId)
  ) {
    throw referenceError(
      'REFERENCE_COMPANY_MISMATCH',
      'Las referencias de la visita no pertenecen a su empresa.',
    )
  }

  if (caregiver.role !== 'cuidador') {
    throw referenceError(
      'INVALID_CAREGIVER_ROLE',
      'La visita debe asignarse a un usuario con rol cuidador.',
    )
  }

  if (!caregiver.isActive) {
    throw referenceError(
      'INACTIVE_CAREGIVER',
      'La visita no puede asignarse a una cuenta pendiente o desactivada.',
    )
  }

  const visit = await Visit.create({
    companyId: data.companyId,
    assistedPersonId: data.assistedPersonId,
    caregiverId: data.caregiverId,
    startAt: data.startAt,
    endAt: data.endAt,
    status: data.status,
  })

  return toCreatedVisit(visit)
}

function toListedVisit(visit) {
  return {
    _id: visit._id,
    companyId: visit.companyId,
    startAt: visit.startAt,
    endAt: visit.endAt,
    status: visit.status,
    assistedPerson: visit.assistedPersonId
      ? { name: visit.assistedPersonId.name }
      : null,
    caregiver: visit.caregiverId
      ? { _id: visit.caregiverId._id, name: visit.caregiverId.name }
      : null,
  }
}

export async function listVisitsByCompanyInPeriod(companyId, from, to) {
  const visits = await Visit.find({
    companyId,
    startAt: { $lt: to },
    endAt: { $gt: from },
  })
    .sort({ startAt: 1, _id: 1 })
    .populate({
      path: 'assistedPersonId',
      select: '_id name companyId',
      match: { companyId },
    })
    .populate({
      path: 'caregiverId',
      select: '_id name companyId role',
      match: { companyId, role: 'cuidador' },
    })
    .lean()

  return visits.map(toListedVisit)
}
