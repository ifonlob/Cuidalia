import { exampleSchedule } from './exampleSchedule.js'
import WeeklyScheduleTable from './WeeklyScheduleTable.jsx'
import WeekSelector from './WeekSelector.jsx'

export default function SchedulesPage() {
  const { days, rows } = exampleSchedule

  return (
    <section aria-labelledby="schedules-title" className="min-w-0 space-y-6 p-4 text-slate-900 sm:p-6">
      <header className="space-y-2">
        <h1 id="schedules-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Cuadrantes
        </h1>
        <p className="text-pretty text-slate-600">Consulta los turnos programados de la semana.</p>
      </header>
      <WeekSelector startDate={days[0]} endDate={days.at(-1)} />
      <WeeklyScheduleTable days={days} rows={rows} />
    </section>
  )
}
