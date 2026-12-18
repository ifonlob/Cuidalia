import CaregiverAbsence from '../models/CaregiverAbsence.js'
import User from '../models/User.js'
import Visit from '../models/Visit.js'

function referenceError(code, message) {
  const error = new Error(message)
  error.code = code
  return error
}

function toCreatedAbsence(absence) {
  return {
    _id: absence._id,
    companyId: absence.companyId,
    caregiverId: absence.caregiverId,
    recordedById: absence.recordedById,
    startAt: absence.startAt,
    endAt: absence.endAt,
    createdAt: absence.createdAt,
    updatedAt: absence.updatedAt,
  }
}

/**
 * Crea una baja tras comprobar, con lecturas reales, que el cuidador existe,
 * está activo, tiene rol `cuidador` y pertenece a `data.companyId`, y que el
 * autor existe, está activo, es `coordinador` y pertenece a esa empresa.
 * `data.companyId` y `data.recordedById` deben proceder del contexto de
 * identidad verificado por la capa HTTP, nunca del cuerpo del cliente.
 *
 * Los rechazos de dominio llevan `code`; un fallo de MongoDB se propaga sin
 * traducirse. Las comprobaciones no son una transacción: si el cuidador se
 * desactivara entre la lectura y la escritura, la baja podría persistirse;
 * las operaciones futuras deben asumir esa limitación o revalidar.
 */
export async function createAbsence(data) {
  const caregiver = await User.findById(data.caregiverId)
    .select('_id companyId role isActive')
    .lean()

  if (!caregiver) {
    throw referenceError(
      'REFERENCE_NOT_FOUND',
      'El cuidador de la baja no existe.',
    )
  }

  const author = await User.findById(data.recordedById)
    .select('_id companyId role isActive')
    .lean()

  if (!author) {
    throw referenceError('REFERENCE_NOT_FOUND', 'El autor de la baja no existe.')
  }

  if (
    !caregiver.companyId.equals(data.companyId) ||
    !author.companyId.equals(data.companyId)
  ) {
    throw referenceError(
      'REFERENCE_COMPANY_MISMATCH',
      'Las referencias de la baja no pertenecen a su empresa.',
    )
  }

  if (caregiver.role !== 'cuidador') {
    throw referenceError(
      'INVALID_CAREGIVER_ROLE',
      'La baja debe registrarse para un usuario con rol cuidador.',
    )
  }

  if (!caregiver.isActive) {
    throw referenceError(
      'INACTIVE_CAREGIVER',
      'La baja debe registrarse para un cuidador activo.',
    )
  }

  if (author.role !== 'coordinador') {
    throw referenceError(
      'INVALID_AUTHOR_ROLE',
      'La baja debe registrarla un usuario con rol coordinador.',
    )
  }

  if (!author.isActive) {
    throw referenceError(
      'INACTIVE_AUTHOR',
      'El autor de la baja debe ser un usuario activo.',
    )
  }

  const absence = await CaregiverAbsence.create({
    companyId: data.companyId,
    caregiverId: data.caregiverId,
    recordedById: data.recordedById,
    startAt: data.startAt,
    endAt: data.endAt,
  })

  return toCreatedAbsence(absence)
}

function toAffectedVisit(visit) {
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

/**
 * Visitas de `caregiverId` en `companyId` que solapan alguna de sus bajas:
 * `visit.startAt < absence.endAt` y `visit.endAt > absence.startAt`
 * (intervalos semiabiertos; una visita que termina justo en el inicio de la
 * baja o empieza justo en su fin no está afectada). Una visita que solape
 * dos bajas se devuelve una sola vez. Sin bajas devuelve `[]`; un fallo de
 * MongoDB se propaga, nunca se disfraza de lista vacía.
 */
export async function listVisitsAffectedByAbsences(companyId, caregiverId) {
  const absences = await CaregiverAbsence.find({ companyId, caregiverId })
    .select('_id startAt endAt')
    .lean()

  if (absences.length === 0) return []

  const visits = await Visit.find({
    companyId,
    caregiverId,
    $or: absences.map((absence) => ({
      startAt: { $lt: absence.endAt },
      endAt: { $gt: absence.startAt },
    })),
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

  return visits.map(toAffectedVisit)
}
