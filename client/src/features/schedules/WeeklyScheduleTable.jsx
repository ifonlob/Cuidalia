const scheduleTimeZone = 'Europe/Madrid'

const dayFormatter = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long',
  day: 'numeric',
  timeZone: scheduleTimeZone,
})

const timeFormatter = new Intl.DateTimeFormat('es-ES', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: scheduleTimeZone,
})

function ShiftList({ shifts }) {
  if (!shifts?.length) return <p className="text-slate-600">Sin turnos</p>

  return (
    <ul role="list" className="space-y-2">
      {shifts.map(({ id, personName, startAt, endAt, statusLabel }) => (
        <li key={id} className="rounded border border-teal-300 bg-teal-50 p-2 wrap-break-word">
          <p className="font-medium">{personName}</p>
          <p className="tabular-nums">
            <time dateTime={startAt}>{timeFormatter.format(new Date(startAt))}</time>
            {' – '}
            <time dateTime={endAt}>{timeFormatter.format(new Date(endAt))}</time>
          </p>
          <p>{statusLabel}</p>
        </li>
      ))}
    </ul>
  )
}

export default function WeeklyScheduleTable({ days, rows, isBusy = false }) {
  return (
    <>
      <p className="text-xs text-slate-600">Las tarjetas muestran a la persona atendida de cada turno.</p>
      <div
        role="region"
        aria-label="Turnos por cuidador y día"
        aria-busy={isBusy}
        tabIndex={0}
        className="max-w-full overflow-x-auto rounded-lg border border-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      >
        <table className="w-full min-w-5xl table-fixed border-collapse bg-white text-left text-sm text-slate-900">
          <caption className="bg-teal-50 px-3 py-2 text-left font-semibold">Cuadrante semanal</caption>
          <thead className="bg-teal-100">
            <tr>
              <th scope="col" className="sticky left-0 z-20 border border-teal-300 bg-teal-100 p-2">Cuidador</th>
              {days.map((day) => (
                <th key={day} scope="col" className="border border-teal-300 p-2">
                  <time dateTime={day}>{dayFormatter.format(new Date(day))}</time>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ id, caregiverName, shiftsByDay }) => (
              <tr key={id}>
                <th scope="row" className="sticky left-0 z-10 border border-teal-300 bg-teal-50 p-2 align-top wrap-break-word">
                  {caregiverName}
                </th>
                {days.map((day) => (
                  <td key={day} className="border border-teal-300 p-2 align-top">
                    <ShiftList shifts={shiftsByDay[day]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
