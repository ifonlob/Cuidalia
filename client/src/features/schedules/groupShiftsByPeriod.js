import { getMadridDayPeriod } from './weekPeriod.js'

export function groupShiftsByPeriod(shifts, period) {
  const rowsByCaregiver = new Map()

  for (const shift of shifts) {
    if (!rowsByCaregiver.has(shift.caregiverId)) {
      rowsByCaregiver.set(shift.caregiverId, {
        id: shift.caregiverId,
        caregiverName: shift.caregiverName,
        shiftsByDay: {},
      })
    }

    const row = rowsByCaregiver.get(shift.caregiverId)
    const shiftStart = new Date(shift.startAt)
    const shiftEnd = new Date(shift.endAt)

    for (const day of period.days) {
      const { from: dayStart, to: dayEnd } = getMadridDayPeriod(day)
      const segmentStart = new Date(Math.max(shiftStart.getTime(), dayStart.getTime()))
      const segmentEnd = new Date(Math.min(shiftEnd.getTime(), dayEnd.getTime()))

      if (segmentStart < segmentEnd) {
        row.shiftsByDay[day] ??= []
        row.shiftsByDay[day].push({
          id: shift.id,
          personName: shift.personName,
          startAt: segmentStart.toISOString(),
          endAt: segmentEnd.toISOString(),
          statusLabel: shift.statusLabel,
        })
      }
    }
  }

  for (const row of rowsByCaregiver.values()) {
    for (const segments of Object.values(row.shiftsByDay)) {
      segments.sort((a, b) => a.startAt.localeCompare(b.startAt) || a.id.localeCompare(b.id))
    }
  }

  return [...rowsByCaregiver.values()]
}
