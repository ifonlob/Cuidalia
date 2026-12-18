import AssistedPerson from '../models/AssistedPerson.js'
import CaregiverAbsence from '../models/CaregiverAbsence.js'
import User from '../models/User.js'
import Visit from '../models/Visit.js'
import { DEMO_COMPANY_ID } from './demoUsers.js'
import { SECOND_COMPANY_ID, seedQuadrants } from './quadrants.js'
import { createAbsence } from '../services/absences.js'
import { createVisit } from '../services/visits.js'
import { normalizeEmail } from '../utils/normalizeEmail.js'

// Ejemplo B1 (S4-01/S4-02), 14/01/2027 09:00-12:00 Europe/Madrid = 08:00-11:00Z.
const ABSENCE_START = new Date('2027-01-14T08:00:00.000Z')
const ABSENCE_END = new Date('2027-01-14T11:00:00.000Z')

async function findUserByEmail(email) {
  const user = await User.findOne({ email: normalizeEmail(email) })
    .select('_id name email role companyId isActive')
    .lean()

  if (!user) {
    throw new Error(`Falta el usuario demo ${email} para sembrar las bajas.`)
  }

  return user
}

async function ensurePerson(companyId, name) {
  const person = await AssistedPerson.findOne({ companyId, name })
    .select('_id name companyId')
    .lean()

  if (!person) {
    throw new Error(`Falta la persona de ejemplo ${name} para sembrar las bajas.`)
  }

  return person
}

async function ensureAbsence(spec, counts) {
  const existing = await CaregiverAbsence.findOne(spec)
    .select('_id')
    .lean()

  if (existing) {
    counts.existing += 1
    return
  }

  await createAbsence(spec)
  counts.created += 1
}

async function ensureVisit(spec, counts) {
  const existing = await Visit.findOne(spec).select('_id').lean()

  if (existing) {
    counts.existing += 1
    return
  }

  await createVisit(spec)
  counts.created += 1
}

/**
 * Siembra, de forma repetible y sin duplicar, la matriz B1 de RF-03:
 * la baja de Ana en la empresa demo con sus visitas V1/V2a/V3 y la copia
 * en la segunda empresa para Carmen. Se apoya en seedQuadrants() para
 * usuarios y personas; escribe siempre a través de createAbsence y
 * createVisit. La clave natural de cada pieza (empresa, referencias e
 * intervalo) hace la segunda ejecución un no-op con contadores en
 * `existing`; dos ejecuciones concurrentes podrían duplicar alguna pieza
 * porque el índice de bajas no es único (decisión de S4-01).
 */
export async function seedAbsences() {
  const quadrants = await seedQuadrants()

  const ana = await findUserByEmail('ana@cuidalia.example')
  const coordinacion = await findUserByEmail('coordinacion@cuidalia.example')
  const carmen = await findUserByEmail('carmen@cuidalia.example')
  const coordinacionSegunda = await findUserByEmail(
    'coordinacion2@cuidalia.example',
  )

  const maria = await ensurePerson(DEMO_COMPANY_ID, 'María Ejemplo')
  const lucia = await ensurePerson(SECOND_COMPANY_ID, 'Lucía Ejemplo')

  const absences = { created: 0, existing: 0 }
  await ensureAbsence(
    {
      companyId: DEMO_COMPANY_ID,
      caregiverId: ana._id,
      recordedById: coordinacion._id,
      startAt: ABSENCE_START,
      endAt: ABSENCE_END,
    },
    absences,
  )
  await ensureAbsence(
    {
      companyId: SECOND_COMPANY_ID,
      caregiverId: carmen._id,
      recordedById: coordinacionSegunda._id,
      startAt: ABSENCE_START,
      endAt: ABSENCE_END,
    },
    absences,
  )

  const absenceVisits = { created: 0, existing: 0 }
  const visitSpecs = [
    // V2a: termina justo al empezar la baja (08:00Z). No afectada.
    {
      startAt: new Date('2027-01-14T07:00:00.000Z'),
      endAt: new Date('2027-01-14T08:00:00.000Z'),
    },
    // V1: solapa el inicio de la baja. Única afectada en la empresa demo.
    {
      startAt: new Date('2027-01-14T07:30:00.000Z'),
      endAt: new Date('2027-01-14T08:30:00.000Z'),
    },
    // V3: empieza justo al terminar la baja (11:00Z). No afectada.
    {
      startAt: new Date('2027-01-14T11:00:00.000Z'),
      endAt: new Date('2027-01-14T12:00:00.000Z'),
    },
  ]
  for (const spec of visitSpecs) {
    await ensureVisit(
      {
        companyId: DEMO_COMPANY_ID,
        assistedPersonId: maria._id,
        caregiverId: ana._id,
        ...spec,
      },
      absenceVisits,
    )
  }
  await ensureVisit(
    {
      companyId: SECOND_COMPANY_ID,
      assistedPersonId: lucia._id,
      caregiverId: carmen._id,
      startAt: new Date('2027-01-14T09:00:00.000Z'),
      endAt: new Date('2027-01-14T10:00:00.000Z'),
    },
    absenceVisits,
  )

  return { quadrants, absences, absenceVisits }
}
