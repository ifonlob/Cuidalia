import { useState } from 'react'

import { exampleShifts } from './exampleSchedule.js'
import { groupShiftsByPeriod } from './groupShiftsByPeriod.js'
import { getWeekPeriod, shiftWeekPeriod } from './weekPeriod.js'
import WeeklyScheduleTable from './WeeklyScheduleTable.jsx'
import WeekSelector from './WeekSelector.jsx'

export default function SchedulesPage() {
  const [period, setPeriod] = useState(() => getWeekPeriod(new Date()))

  const isCurrentWeek = period.from.getTime() === getWeekPeriod(new Date()).from.getTime()
  const rows = groupShiftsByPeriod(exampleShifts, period)

  return (
    <section aria-labelledby="schedules-title" className="min-w-0 space-y-6 p-4 text-slate-900 sm:p-6">
      <header className="space-y-2">
        <h1 id="schedules-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Cuadrantes
        </h1>
        <p className="text-pretty text-slate-600">Consulta los turnos programados de la semana.</p>
      </header>
      <WeekSelector
        period={period}
        isCurrentWeek={isCurrentWeek}
        onPreviousWeek={() => setPeriod((current) => shiftWeekPeriod(current, -1))}
        onNextWeek={() => setPeriod((current) => shiftWeekPeriod(current, 1))}
        onResetWeek={() => setPeriod(getWeekPeriod(new Date()))}
      />
      <WeeklyScheduleTable days={period.days} rows={rows} />
    </section>
  )
}
