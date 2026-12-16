const TIME_ZONE = 'Europe/Madrid'
const MAX_OFFSET_ITERATIONS = 3

const madridPartsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

function assertValidDate(value, label) {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
    throw new TypeError(`${label} debe ser un Date válido.`)
  }
}

function getMadridParts(date) {
  const parts = {}
  for (const part of madridPartsFormatter.formatToParts(date)) {
    if (part.type !== 'literal') parts[part.type] = Number(part.value)
  }
  return parts
}

function formatCalendarDate(year, month, day) {
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10)
}

function addDays(calendarDate, days) {
  const [year, month, day] = calendarDate.split('-').map(Number)
  return formatCalendarDate(year, month, day + days)
}

function mondayOffset(calendarDate) {
  const [year, month, day] = calendarDate.split('-').map(Number)
  const utcWeekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  return (utcWeekday + 6) % 7
}

function madridWallClockAsUtc(date) {
  const { year, month, day, hour, minute, second } = getMadridParts(date)
  return Date.UTC(year, month - 1, day, hour, minute, second)
}

function madridMidnightToUtc(calendarDate) {
  const [year, month, day] = calendarDate.split('-').map(Number)
  const desiredWallClock = Date.UTC(year, month - 1, day)

  let candidate = desiredWallClock
  for (let iteration = 0; iteration < MAX_OFFSET_ITERATIONS; iteration += 1) {
    const offset = madridWallClockAsUtc(new Date(candidate)) - candidate
    const nextCandidate = desiredWallClock - offset
    if (nextCandidate === candidate) break
    candidate = nextCandidate
  }

  return new Date(candidate)
}

function buildPeriodFromMonday(monday) {
  const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index))

  return {
    from: madridMidnightToUtc(monday),
    to: madridMidnightToUtc(addDays(monday, 7)),
    days,
  }
}

export function getWeekPeriod(date) {
  assertValidDate(date, 'El instante')

  const { year, month, day } = getMadridParts(date)
  const calendarDate = formatCalendarDate(year, month, day)
  const monday = addDays(calendarDate, -mondayOffset(calendarDate))

  return buildPeriodFromMonday(monday)
}

export function getMadridDayPeriod(calendarDate) {
  if (typeof calendarDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(calendarDate)) {
    throw new TypeError('La fecha debe tener formato YYYY-MM-DD.')
  }

  const [year, month, day] = calendarDate.split('-').map(Number)
  if (formatCalendarDate(year, month, day) !== calendarDate) {
    throw new TypeError('La fecha de calendario no existe.')
  }

  return {
    from: madridMidnightToUtc(calendarDate),
    to: madridMidnightToUtc(addDays(calendarDate, 1)),
  }
}

export function shiftWeekPeriod(period, weeks) {
  if (!period || typeof period !== 'object') {
    throw new TypeError('El periodo debe ser un objeto con from y to.')
  }
  assertValidDate(period.from, 'El inicio del periodo')
  assertValidDate(period.to, 'El fin del periodo')
  if (!Number.isInteger(weeks)) {
    throw new TypeError('El desplazamiento debe ser un número entero de semanas.')
  }

  const base = getWeekPeriod(period.from)
  return buildPeriodFromMonday(addDays(base.days[0], weeks * 7))
}
