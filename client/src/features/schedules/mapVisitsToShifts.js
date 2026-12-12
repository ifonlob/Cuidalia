// Clave interna de la fila de presentación para visitas sin cuidador válido.
// No es el identificador de ningún cuidador real.
export const UNAVAILABLE_CAREGIVER_ID = '__sin_cuidar__'

const STATUS_LABELS = {
  scheduled: 'Programado',
}

function caregiverIdOf(caregiver) {
  if (!caregiver) return UNAVAILABLE_CAREGIVER_ID
  if (!caregiver.id) {
    throw new TypeError('La visita incluye un cuidador sin identificador.')
  }
  return caregiver.id
}

export function mapVisitsToShifts(visits) {
  return visits.map((visit) => ({
    id: visit.id,
    caregiverId: caregiverIdOf(visit.caregiver),
    caregiverName: visit.caregiver?.name ?? 'Cuidador no disponible',
    personName: visit.assistedPerson?.name ?? 'Persona atendida no disponible',
    startAt: visit.startAt,
    endAt: visit.endAt,
    statusLabel: STATUS_LABELS[visit.status] ?? 'Estado no disponible',
  }))
}
