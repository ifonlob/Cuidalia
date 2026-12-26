import { z } from 'zod'

import { normalizeEmail } from '../utils/normalizeEmail.js'

// Validación de la consulta del directorio de trabajadores (#222).
// Mismo contrato de resultado que parseVisitsPeriod: { success, data?, details? }.

const MAX_Q_LENGTH = 100
const DEFAULT_LIMIT = 50
const MAX_LIMIT = 100

function parseBoundedInteger(value, field, { min, max, fallback }, details) {
  if (value === undefined) return fallback

  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    details.push({ field, message: 'Debe ser un número entero sin signo.' })
    return null
  }

  const parsed = Number(value)
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    details.push({ field, message: `Debe estar entre ${min} y ${max}.` })
    return null
  }

  return parsed
}

export function parseWorkersQuery(query = {}) {
  const details = []

  let q
  if (query.q !== undefined) {
    if (typeof query.q !== 'string') {
      details.push({ field: 'q', message: 'Debe ser un texto.' })
    } else if (query.q.trim().length > MAX_Q_LENGTH) {
      details.push({ field: 'q', message: `No puede superar los ${MAX_Q_LENGTH} caracteres.` })
    } else if (query.q.trim().length > 0) {
      q = query.q.trim()
    }
  }

  const limit = parseBoundedInteger(
    query.limit, 'limit', { min: 1, max: MAX_LIMIT, fallback: DEFAULT_LIMIT }, details,
  )
  const offset = parseBoundedInteger(
    query.offset, 'offset', { min: 0, max: Number.MAX_SAFE_INTEGER, fallback: 0 }, details,
  )

  let includeDeactivated = false
  if (query.includeDeactivated !== undefined) {
    if (query.includeDeactivated === 'true') {
      includeDeactivated = true
    } else if (query.includeDeactivated !== 'false') {
      details.push({ field: 'includeDeactivated', message: 'Debe ser true o false.' })
    }
  }

  if (details.length > 0) {
    return { success: false, details }
  }

  return { success: true, data: { q, limit, offset, includeDeactivated } }
}

const createWorkerSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  email: z.string().transform(normalizeEmail).pipe(z.email().max(254)),
})

export function parseCreateWorker(body) {
  return createWorkerSchema.safeParse(body)
}

const updateWorkerSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
})

export function parseUpdateWorker(body) {
  return updateWorkerSchema.safeParse(body)
}
