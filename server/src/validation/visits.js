const ISO_UTC_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?Z$/
const MAX_PERIOD_MS = 32 * 24 * 60 * 60 * 1000

function parseInstant(value, field, details) {
  if (value === undefined) {
    details.push({ field, message: 'Falta el parámetro de consulta.' })
    return null
  }

  const match = typeof value === 'string' ? ISO_UTC_PATTERN.exec(value) : null
  const date = match ? new Date(value) : null

  if (
    !date ||
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== Number(match[1]) ||
    date.getUTCMonth() + 1 !== Number(match[2]) ||
    date.getUTCDate() !== Number(match[3]) ||
    date.getUTCHours() !== Number(match[4]) ||
    date.getUTCMinutes() !== Number(match[5]) ||
    date.getUTCSeconds() !== Number(match[6])
  ) {
    details.push({
      field,
      message: 'Usa un instante ISO 8601 válido en UTC, por ejemplo 2026-12-06T23:00:00Z.',
    })
    return null
  }

  return date
}

export function parseVisitsPeriod(query) {
  const details = []
  const from = parseInstant(query?.from, 'from', details)
  const to = parseInstant(query?.to, 'to', details)

  if (details.length > 0) {
    return { success: false, details }
  }

  if (from >= to) {
    return {
      success: false,
      details: [{ field: 'to', message: 'El fin debe ser posterior al inicio.' }],
    }
  }

  if (to.getTime() - from.getTime() > MAX_PERIOD_MS) {
    return {
      success: false,
      details: [{ field: 'to', message: 'El periodo no puede superar los 32 días.' }],
    }
  }

  return { success: true, data: { from, to } }
}
