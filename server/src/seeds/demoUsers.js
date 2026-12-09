import { Types } from 'mongoose'

import User from '../models/User.js'
import { createUser } from '../services/users.js'
import { normalizeEmail } from '../utils/normalizeEmail.js'
import { hashPassword } from '../utils/password.js'

export const DEMO_COMPANY_ID = new Types.ObjectId('507f1f77bcf86cd799439012')
export const DEMO_PASSWORD = 'CuidaliaDemo2026!'

export const DEMO_USERS = [
  {
    name: 'Coordinación Demo',
    email: 'coordinacion@cuidalia.example',
    role: 'coordinador',
    isActive: true,
  },
  {
    name: 'Ana Demo',
    email: 'ana@cuidalia.example',
    role: 'cuidador',
    isActive: true,
  },
  {
    name: 'Luis Demo',
    email: 'luis@cuidalia.example',
    role: 'cuidador',
    isActive: true,
  },
  {
    name: 'Usuario Inactivo',
    email: 'inactivo@cuidalia.example',
    role: 'cuidador',
    isActive: false,
  },
]

export async function seedDemoUsers() {
  let created = 0
  let existing = 0

  for (const fixture of DEMO_USERS) {
    const email = normalizeEmail(fixture.email)
    const alreadyExists = await User.exists({ email })

    if (alreadyExists) {
      existing += 1
      continue
    }

    const passwordHash = await hashPassword(DEMO_PASSWORD)

    try {
      await createUser({
        name: fixture.name,
        email,
        passwordHash,
        role: fixture.role,
        companyId: DEMO_COMPANY_ID,
        isActive: fixture.isActive,
      })
      created += 1
    } catch (error) {
      if (error?.code === 11000) {
        existing += 1
        continue
      }
      throw error
    }
  }

  return { created, existing }
}
