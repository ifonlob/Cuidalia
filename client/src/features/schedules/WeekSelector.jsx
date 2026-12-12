import { useId } from 'react'

const weekRangeFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Madrid',
})

const buttonClassName = 'grid size-11 shrink-0 place-items-center rounded border border-teal-200 bg-slate-50 text-slate-600 disabled:cursor-not-allowed disabled:opacity-50'

export default function WeekSelector({ startDate, endDate }) {
  const noticeId = useId()
  const weekRange = weekRangeFormatter.formatRange(new Date(startDate), new Date(endDate))

  return (
    <div role="group" aria-label="Semana" className="space-y-2">
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-label="Semana anterior"
          aria-describedby={noticeId}
          className={buttonClassName}
          disabled
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
            <path d="m15 6-6 6 6 6" />
          </svg>
        </button>
        <span className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-center font-medium tabular-nums">
          {weekRange}
        </span>
        <button
          type="button"
          aria-label="Semana siguiente"
          aria-describedby={noticeId}
          className={buttonClassName}
          disabled
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
      </div>
      <p id={noticeId} className="text-sm text-slate-600">
        La navegación semanal aún no está disponible.
      </p>
    </div>
  )
}
