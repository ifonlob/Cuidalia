import { Types } from 'mongoose'

export const COMPANY_ID = new Types.ObjectId('507f1f77bcf86cd799439012')
export const DEMO_PASSWORD = 'CuidaliaDemo2026!'
// Hash ficticio de DEMO_PASSWORD con coste 12, generado una sola vez para las pruebas.
export const DEMO_PASSWORD_HASH = '$2b$12$2mUFC9ekqlHb4BbU6k.O0eqd4HdwQC.pCXyR4vnx2ZlDJT0jScGmS'

export function userData(overrides = {}) {
  return {
    name: 'Ana Demo',
    email: 'ana@cuidalia.example',
    passwordHash: DEMO_PASSWORD_HASH,
    role: 'cuidador',
    companyId: COMPANY_ID,
    isActive: true,
    ...overrides,
  }
}

export function sessionData(overrides = {}) {
  return {
    userId: new Types.ObjectId(),
    currentRefreshHash: 'current-refresh-hash',
    csrfToken: 'csrf-token',
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    ...overrides,
  }
}

export function consumedHashes(count) {
  return Array.from({ length: count }, (_, index) => `consumed-refresh-hash-${index}`)
}
