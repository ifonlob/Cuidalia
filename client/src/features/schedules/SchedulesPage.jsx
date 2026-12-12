import { useContext, useEffect, useState } from 'react'

import { AuthContext } from '../auth/authContext.js'
import { groupShiftsByPeriod } from './groupShiftsByPeriod.js'
import { mapVisitsToShifts } from './mapVisitsToShifts.js'
import { getWeekPeriod, shiftWeekPeriod } from './weekPeriod.js'
import WeeklyScheduleTable from './WeeklyScheduleTable.jsx'
import WeekSelector from './WeekSelector.jsx'

export default function SchedulesPage({ visitsApi }) {
  const auth = useContext(AuthContext)
  const [period, setPeriod] = useState(() => getWeekPeriod(new Date()))
  const [result, setResult] = useState({ key: null, visits: [] })

  const isAuthenticated = auth?.status === 'authenticated'
  const userId = auth?.user?.id ?? null
  const sessionGeneration = auth?.sessionGeneration ?? null
  const requestKey = isAuthenticated ? `${userId}|${sessionGeneration}|${period.from.getTime()}` : null
  const visits = result.key === requestKey ? result.visits : []

  useEffect(() => {
    if (!isAuthenticated) return

    const controller = new AbortController()
    let cancelled = false

    visitsApi.getVisits({ from: period.from, to: period.to, signal: controller.signal })
      .then((nextVisits) => {
        if (!cancelled) setResult({ key: requestKey, visits: nextVisits })
      })
      .catch(() => {
        // Los estados de error se representan en el incremento 2.
      })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [period, isAuthenticated, userId, sessionGeneration, visitsApi, requestKey])

  if (!visitsApi || typeof visitsApi.getVisits !== 'function') {
    throw new TypeError('SchedulesPage necesita una visitsApi con getVisits.')
  }

  const isCurrentWeek = period.from.getTime() === getWeekPeriod(new Date()).from.getTime()
  const rows = groupShiftsByPeriod(mapVisitsToShifts(visits), period)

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
