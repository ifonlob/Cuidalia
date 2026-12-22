import { useId } from 'react'

const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Madrid',
})

export default function VisitConversation({ status, messages = [], onRefresh }) {
  const titleId = useId()
  const loading = status === 'loading'
  const failed = status === 'error'
  const ready = status === 'ready'
  const hasMessages = ready && messages.length > 0

  function refresh() {
    if (!loading) {
      onRefresh()
    }
  }

  return (
    <section aria-labelledby={titleId} className="min-w-0 rounded-lg border border-slate-200 bg-white p-4 text-slate-900 sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={titleId} className="text-lg font-semibold">Conversación interna</h2>
        <button
          type="button"
          onClick={refresh}
          aria-disabled={loading}
          className="min-h-11 rounded border border-teal-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 aria-disabled:cursor-not-allowed aria-disabled:bg-slate-100"
        >
          {failed ? 'Reintentar' : 'Actualizar conversación'}
        </button>
      </header>

      <p role="status" className={hasMessages || failed ? 'sr-only' : 'mt-3 text-sm text-slate-600'}>
        {loading && 'Cargando mensajes…'}
        {ready && (hasMessages ? `Mensajes en el historial: ${messages.length}.` : 'Todavía no hay mensajes.')}
      </p>
      {failed && (
        <p role="alert" className="mt-3 text-sm text-red-800">
          No se pudo cargar la conversación. Vuelve a intentarlo.
        </p>
      )}
      {hasMessages && (
        <ol aria-label="Mensajes" role="list" className="mt-3 divide-y divide-slate-200 border-t border-slate-200">
          {messages.map(({ id, author, date, text }) => (
            <li key={id} className="min-w-0 py-3 last:pb-0">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                <span className="font-medium wrap-anywhere">{author}</span>
                <time dateTime={date} className="text-slate-600 tabular-nums">
                  {dateFormatter.format(new Date(date))}
                </time>
              </div>
              <p className="mt-1 whitespace-pre-wrap wrap-anywhere">{text}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
