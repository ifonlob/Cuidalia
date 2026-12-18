import { useContext, useEffect, useState } from 'react'

import { AuthContext } from '../auth/authContext.js'
import { groupShiftsByPeriod } from './groupShiftsByPeriod.js'
import { mapVisitsToShifts } from './mapVisitsToShifts.js'
import { getWeekPeriod, shiftWeekPeriod } from './weekPeriod.js'
import WeeklyScheduleTable from './WeeklyScheduleTable.jsx'
import WeekSelector from './WeekSelector.jsx'

const retryButtonClassName = 'h-11 shrink-0 rounded border border-teal-200 bg-slate-50 px-3 font-medium text-slate-700 hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 active:bg-teal-200'

function getErrorInfo(error) {
  const response = error?.response
  const contractError = response?.data?.error
  const details = Array.isArray(contractError?.details) ? contractError.details : []

  if (!response) {
    return error instanceof TypeError
      ? { message: 'La respuesta del servidor no es válida.', details, retryable: false }
      : { message: 'No se ha podido contactar con el servidor.', details, retryable: true }
  }

  switch (response.status) {
    case 400:
      return { message: contractError?.message ?? 'Revisa el periodo seleccionado.', details, retryable: false }
    case 401:
      return { message: 'La sesión no es válida. Inicia sesión de nuevo.', details, retryable: false }
    case 403:
      return { message: 'No tienes permiso para consultar los cuadrantes.', details, retryable: false }
    case 503:
      return { message: contractError?.message ?? 'El servicio no está disponible. Inténtalo más tarde.', details, retryable: true }
    default:
      return {
        message: contractError?.message ?? 'Se ha producido un error inesperado.',
        details,
        retryable: response.status >= 500,
      }
  }
}

function isCancellation(error) {
  return error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED'
}

export default function SchedulesPage({ visitsApi }) {
  const auth = useContext(AuthContext)
  const [period, setPeriod] = useState(() => getWeekPeriod(new Date()))
  const [query, setQuery] = useState({ key: null, status: 'idle', visits: [], error: null })
  const [retryNonce, setRetryNonce] = useState(0)

  const isAuthenticated = auth?.status === 'authenticated'
  const userId = auth?.user?.id ?? null
  const sessionGeneration = auth?.sessionGeneration ?? null
  const requestKey = isAuthenticated ? `${userId}|${sessionGeneration}|${period.from.getTime()}|${retryNonce}` : null

  const currentQuery = query.key === requestKey ? query : null
  const status = !isAuthenticated ? 'idle' : (currentQuery?.status ?? 'pending')
  const visibleShifts = status === 'success' ? currentQuery.visits : []
  const errorInfo = status === 'error' ? getErrorInfo(currentQuery.error) : null
  const showTable = status === 'idle' || status === 'pending' || (status === 'success' && visibleShifts.length > 0)

  useEffect(() => {
    if (!isAuthenticated) return

    const controller = new AbortController()
    let cancelled = false

    visitsApi.getVisits({ from: period.from, to: period.to, signal: controller.signal })
      .then((dtoVisits) => {
        if (cancelled) return
        try {
          const shifts = mapVisitsToShifts(dtoVisits)
          setQuery({ key: requestKey, status: 'success', visits: shifts, error: null })
        } catch (error) {
          setQuery({ key: requestKey, status: 'error', visits: [], error })
        }
      })
      .catch((error) => {
        if (cancelled || isCancellation(error)) return
        setQuery({ key: requestKey, status: 'error', visits: [], error })
      })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [period, isAuthenticated, userId, sessionGeneration, retryNonce, visitsApi, requestKey])

  if (!visitsApi || typeof visitsApi.getVisits !== 'function') {
    throw new TypeError('SchedulesPage necesita una visitsApi con getVisits.')
  }

  const isCurrentWeek = period.from.getTime() === getWeekPeriod(new Date()).from.getTime()
  const rows = groupShiftsByPeriod(visibleShifts, period)

  return (
    <section aria-labelledby="schedules-title" className="min-w-0 space-y-6 p-4 text-slate-900 sm:p-6">
      <header className="space-y-2">
        <h1 id="schedules-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Cuadrantes
        </h1>
        <p className="text-pretty text-slate-600">Consulta los turnos programados de la semana.</p>
        {isAuthenticated && (
          <button
            type="button"
            className={retryButtonClassName}
            onClick={() => auth.logout()}
          >
            Cerrar sesión
          </button>
        )}
      </header>
      <WeekSelector
        period={period}
        isCurrentWeek={isCurrentWeek}
        onPreviousWeek={() => setPeriod((current) => shiftWeekPeriod(current, -1))}
        onNextWeek={() => setPeriod((current) => shiftWeekPeriod(current, 1))}
        onResetWeek={() => setPeriod(getWeekPeriod(new Date()))}
      />
      {status === 'pending' && (
        <p role="status" className="text-slate-600">
          Cargando turnos…
        </p>
      )}
      {status === 'error' && (
        <div role="alert" className="space-y-3 rounded border border-teal-300 bg-white px-4 py-3">
          <p className="font-medium text-slate-800">{errorInfo.message}</p>
          {errorInfo.details.length > 0 && (
            <ul className="list-disc ps-5 text-sm text-slate-600">
              {errorInfo.details.map((detail, index) => (
                <li key={`${detail.field}-${index}`}>{detail.message}</li>
              ))}
            </ul>
          )}
          {errorInfo.retryable && (
            <button
              type="button"
              className={retryButtonClassName}
              onClick={() => setRetryNonce((nonce) => nonce + 1)}
            >
              Reintentar
            </button>
          )}
        </div>
      )}
      {status === 'success' && visibleShifts.length === 0 && (
        <p role="status" className="rounded border border-teal-300 bg-white px-4 py-6 text-center text-slate-600">
          No hay turnos para esta semana.
        </p>
      )}
      {showTable && <WeeklyScheduleTable days={period.days} rows={rows} isBusy={status === 'pending'} />}
    </section>
  )
}
