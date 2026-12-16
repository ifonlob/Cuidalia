const weekRangeFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Madrid',
})

const buttonClassName = 'grid size-11 shrink-0 place-items-center rounded border border-teal-200 bg-slate-50 text-slate-600 hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 active:bg-teal-200 disabled:cursor-not-allowed disabled:opacity-50'

const resetButtonClassName = 'h-11 shrink-0 rounded border border-teal-200 bg-slate-50 px-3 font-medium text-slate-700 hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 active:bg-teal-200 disabled:cursor-not-allowed disabled:opacity-50'

export default function WeekSelector({ period, isCurrentWeek, onPreviousWeek, onNextWeek, onResetWeek }) {
  const weekRange = weekRangeFormatter.formatRange(new Date(period.days[0]), new Date(period.days.at(-1)))

  return (
    <div role="group" aria-label="Semana">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-label="Semana anterior"
          className={buttonClassName}
          onClick={onPreviousWeek}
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
          className={buttonClassName}
          onClick={onNextWeek}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
        <button
          type="button"
          className={resetButtonClassName}
          onClick={onResetWeek}
          disabled={isCurrentWeek}
        >
          Esta semana
        </button>
      </div>
    </div>
  )
}
