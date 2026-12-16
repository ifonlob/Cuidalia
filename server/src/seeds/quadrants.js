import { Types } from 'mongoose'

import AssistedPerson from '../models/AssistedPerson.js'
import User from '../models/User.js'
import Visit from '../models/Visit.js'
import { createUser } from '../services/users.js'
import { createVisit } from '../services/visits.js'
import { normalizeEmail } from '../utils/normalizeEmail.js'
import { hashPassword } from '../utils/password.js'
import { DEMO_COMPANY_ID, DEMO_PASSWORD, seedDemoUsers } from './demoUsers.js'

export const SECOND_COMPANY_ID = new Types.ObjectId('507f1f77bcf86cd799439013')

const SECOND_COMPANY_USERS = [
  {
    name: 'Coordinación Segunda',
    email: 'coordinacion2@cuidalia.example',
    role: 'coordinador',
    isActive: true,
  },
  {
    name: 'Carmen Segunda',
    email: 'carmen@cuidalia.example',
    role: 'cuidador',
    isActive: true,
  },
]

const PUBLIC_USER_PROJECTION = '_id name email role companyId isActive'

async function findUserByEmail(email) {
  return User.findOne({ email: normalizeEmail(email) })
    .select(PUBLIC_USER_PROJECTION)
    .lean()
}

async function ensureSecondCompanyUser(fixture, counts) {
  const email = normalizeEmail(fixture.email)
  const alreadyExists = await User.exists({ email })

  if (alreadyExists) {
    counts.existing += 1
    return
  }

  const passwordHash = await hashPassword(DEMO_PASSWORD)

  try {
    await createUser({
      name: fixture.name,
      email,
      passwordHash,
      role: fixture.role,
      companyId: SECOND_COMPANY_ID,
      isActive: fixture.isActive,
    })
    counts.created += 1
  } catch (error) {
    if (error?.code === 11000) {
      counts.existing += 1
      return
    }
    throw error
  }
}

async function ensureAssistedPerson(spec, counts) {
  const existing = await AssistedPerson.findOne({
    companyId: spec.companyId,
    name: spec.name,
  })
    .select('_id name companyId')
    .lean()

  if (existing) {
    counts.existing += 1
    return existing
  }

  const created = await AssistedPerson.create({
    name: spec.name,
    companyId: spec.companyId,
  })
  counts.created += 1
  return created
}

async function ensureVisit(spec, counts) {
  const existing = await Visit.findOne({
    companyId: spec.companyId,
    assistedPersonId: spec.assistedPersonId,
    caregiverId: spec.caregiverId,
    startAt: spec.startAt,
    endAt: spec.endAt,
  })
    .select('_id')
    .lean()

  if (existing) {
    counts.existing += 1
    return
  }

  await createVisit(spec)
  counts.created += 1
}

export async function seedQuadrants() {
  const demoUsers = await seedDemoUsers()

  const anaDemo = await findUserByEmail('ana@cuidalia.example')
  const luisDemo = await findUserByEmail('luis@cuidalia.example')

  if (!anaDemo || !luisDemo) {
    throw new Error('Faltan los cuidadores demo para sembrar los cuadrantes.')
  }

  const secondCompanyUsers = { created: 0, existing: 0 }
  for (const fixture of SECOND_COMPANY_USERS) {
    await ensureSecondCompanyUser(fixture, secondCompanyUsers)
  }

  const carmenSegunda = await findUserByEmail('carmen@cuidalia.example')

  if (!carmenSegunda) {
    throw new Error('Falta la cuidadora de la segunda empresa para sembrar los cuadrantes.')
  }

  const assistedPersons = { created: 0, existing: 0 }
  const maria = await ensureAssistedPerson(
    { name: 'María Ejemplo', companyId: DEMO_COMPANY_ID },
    assistedPersons,
  )
  const jorge = await ensureAssistedPerson(
    { name: 'Jorge Ejemplo', companyId: DEMO_COMPANY_ID },
    assistedPersons,
  )
  const lucia = await ensureAssistedPerson(
    { name: 'Lucía Ejemplo', companyId: SECOND_COMPANY_ID },
    assistedPersons,
  )

  const visits = { created: 0, existing: 0 }
  const visitSpecs = [
    {
      companyId: DEMO_COMPANY_ID,
      assistedPersonId: maria._id,
      caregiverId: anaDemo._id,
      startAt: new Date('2026-12-06T22:00:00Z'),
      endAt: new Date('2026-12-07T00:00:00Z'),
    },
    {
      companyId: DEMO_COMPANY_ID,
      assistedPersonId: jorge._id,
      caregiverId: luisDemo._id,
      startAt: new Date('2026-12-07T07:00:00Z'),
      endAt: new Date('2026-12-07T09:00:00Z'),
    },
    {
      companyId: DEMO_COMPANY_ID,
      assistedPersonId: maria._id,
      caregiverId: luisDemo._id,
      startAt: new Date('2026-12-09T15:00:00Z'),
      endAt: new Date('2026-12-09T17:00:00Z'),
    },
    {
      companyId: DEMO_COMPANY_ID,
      assistedPersonId: jorge._id,
      caregiverId: anaDemo._id,
      startAt: new Date('2026-12-06T21:00:00Z'),
      endAt: new Date('2026-12-06T23:00:00Z'),
    },
    {
      companyId: DEMO_COMPANY_ID,
      assistedPersonId: maria._id,
      caregiverId: anaDemo._id,
      startAt: new Date('2026-12-13T23:00:00Z'),
      endAt: new Date('2026-12-14T01:00:00Z'),
    },
    {
      companyId: SECOND_COMPANY_ID,
      assistedPersonId: lucia._id,
      caregiverId: carmenSegunda._id,
      startAt: new Date('2026-12-07T07:00:00Z'),
      endAt: new Date('2026-12-07T09:00:00Z'),
    },
  ]

  for (const spec of visitSpecs) {
    await ensureVisit(spec, visits)
  }

  return { demoUsers, secondCompanyUsers, assistedPersons, visits }
}
