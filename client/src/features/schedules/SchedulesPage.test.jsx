import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AuthContext } from '../auth/authContext.js'
import SchedulesPage from './SchedulesPage.jsx'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-09T10:00:00.000Z'))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function dtoVisit(overrides = {}) {
  return {
    id: 'visit-1',
    startAt: '2026-12-07T07:00:00.000Z',
    endAt: '2026-12-07T09:00:00.000Z',
    assistedPerson: { name: 'María Ejemplo' },
    caregiver: { id: 'caregiver-1', name: 'Ana Ejemplo' },
    status: 'scheduled',
    ...overrides,
  }
}

const currentWeekVisits = [
  dtoVisit(),
  dtoVisit({ id: 'visit-2', assistedPerson: { name: 'Luis Ejemplo' }, startAt: '2026-12-07T11:00:00.000Z', endAt: '2026-12-07T12:00:00.000Z' }),
  dtoVisit({ id: 'visit-4', assistedPerson: { name: 'Nora Ejemplo' }, startAt: '2026-12-11T22:00:00.000Z', endAt: '2026-12-12T00:00:00.000Z' }),
  dtoVisit({ id: 'visit-0', assistedPerson: { name: 'Clara Ejemplo' }, caregiver: { id: 'caregiver-2', name: 'Eva Ejemplo' }, startAt: '2026-12-06T22:00:00.000Z', endAt: '2026-12-07T00:00:00.000Z' }),
  dtoVisit({ id: 'visit-3', assistedPerson: { name: 'Pablo Ejemplo' }, caregiver: { id: 'caregiver-2', name: 'Eva Ejemplo' }, startAt: '2026-12-13T15:00:00.000Z', endAt: '2026-12-13T17:00:00.000Z' }),
]

const nextWeekVisits = [
  dtoVisit({ id: 'visit-6', startAt: '2026-12-14T07:00:00.000Z', endAt: '2026-12-14T09:00:00.000Z' }),
]

function authValue(status = 'authenticated', userId = 'coordinator-1', sessionGeneration = 1) {
  return {
    status,
    user: status === 'authenticated' ? { id: userId, name: 'Coord Ejemplo', role: 'coordinador' } : null,
    errorCode: null,
    pendingLogout: false,
    sessionGeneration,
    login: vi.fn(),
    logout: vi.fn(),
    retry: vi.fn(),
  }
}

function renderPage(visitsApi, { status = 'authenticated', userId = 'coordinator-1', sessionGeneration = 1, strict = false } = {}) {
  const page = (
    <AuthContext.Provider value={authValue(status, userId, sessionGeneration)}>
      <SchedulesPage visitsApi={visitsApi} />
    </AuthContext.Provider>
  )
  return render(strict ? <StrictMode>{page}</StrictMode> : page)
}

function httpError(status, code, message, details) {
  const error = new Error(`Request failed with status code ${status}`)
  error.response = {
    status,
    data: { error: { code, message, ...(details ? { details } : {}) } },
  }
  return error
}

function columnHeaders() {
  const table = screen.getByRole('table', { name: 'Cuadrante semanal' })
  return within(table).getAllByRole('columnheader').map((header) => header.textContent)
}

describe('SchedulesPage', () => {
  it('consulta el periodo visible y muestra las visitas agrupadas', async () => {
    const visitsApi = { getVisits: vi.fn().mockResolvedValue(currentWeekVisits) }
    renderPage(visitsApi)

    expect(await screen.findByText('7–13 de diciembre de 2026')).toBeTruthy()
    expect(visitsApi.getVisits).toHaveBeenCalledExactlyOnceWith({
      from: new Date('2026-12-06T23:00:00.000Z'),
      to: new Date('2026-12-13T23:00:00.000Z'),
      signal: expect.any(AbortSignal),
    })
    expect(columnHeaders()).toEqual([
      'Cuidador', 'lunes 7', 'martes 8', 'miércoles 9', 'jueves 10',
      'viernes 11', 'sábado 12', 'domingo 13',
    ])

    expect(await screen.findByText('Clara Ejemplo')).toBeTruthy()
    const anaRow = screen.getByRole('row', { name: /Ana Ejemplo/ })
    const [monday, , , , friday, saturday] = within(anaRow).getAllByRole('cell')
    expect(within(monday).getAllByRole('listitem').map((shift) => shift.textContent)).toEqual([
      'María Ejemplo08:00 – 10:00Programado',
      'Luis Ejemplo12:00 – 13:00Programado',
    ])
    expect(friday.textContent).toContain('23:00 – 00:00')
    expect(saturday.textContent).toContain('00:00 – 01:00')
  })

  it('navega entre semanas y restablece la actual', async () => {
    const visitsApi = {
      getVisits: vi.fn(async ({ from }) => (from.toISOString().startsWith('2026-12-13') ? nextWeekVisits : currentWeekVisits)),
    }
    renderPage(visitsApi)
    expect(await screen.findByText('Clara Ejemplo')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    expect(await screen.findByText('14–20 de diciembre de 2026')).toBeTruthy()
    expect(columnHeaders()[1]).toBe('lunes 14')
    expect(screen.queryByText('Clara Ejemplo')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Esta semana' }))
    expect(await screen.findByText('7–13 de diciembre de 2026')).toBeTruthy()
    expect(await screen.findByText('Clara Ejemplo')).toBeTruthy()
  })

  it('ignora una respuesta obsoleta que llega tras cambiar de semana', async () => {
    let resolveStale
    const stalePromise = new Promise((resolve) => { resolveStale = resolve })
    const signals = []
    const visitsApi = {
      getVisits: vi.fn(({ signal }) => {
        signals.push(signal)
        return signals.length === 1 ? stalePromise : Promise.resolve(nextWeekVisits)
      }),
    }
    renderPage(visitsApi)

    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    expect(await screen.findByText('María Ejemplo')).toBeTruthy()
    expect(signals[0].aborted).toBe(true)

    resolveStale(currentWeekVisits)
    await new Promise((resolve) => { setTimeout(resolve, 0) })

    expect(screen.queryByText('Clara Ejemplo')).toBeNull()
    expect(screen.getByText('14–20 de diciembre de 2026')).toBeTruthy()
  })

  it('deja de mostrar los datos al perder la sesión y no consulta sin autenticación', async () => {
    const visitsApi = { getVisits: vi.fn().mockResolvedValue(currentWeekVisits) }
    const { rerender } = renderPage(visitsApi)
    expect(await screen.findByText('Clara Ejemplo')).toBeTruthy()
    const callsWhenAuthenticated = visitsApi.getVisits.mock.calls.length

    rerender(
      <AuthContext.Provider value={authValue('unauthenticated')}>
        <SchedulesPage visitsApi={visitsApi} />
      </AuthContext.Provider>,
    )

    await vi.waitFor(() => expect(screen.queryByText('Clara Ejemplo')).toBeNull())
    expect(visitsApi.getVisits.mock.calls.length).toBe(callsWhenAuthenticated)
  })

  it('no reutiliza los datos tras cerrar y reabrir sesión con el mismo usuario y semana', async () => {
    let resolveSecondFetch
    const secondFetch = new Promise((resolve) => { resolveSecondFetch = resolve })
    const visitsApi = {
      getVisits: vi.fn()
        .mockResolvedValueOnce(currentWeekVisits)
        .mockReturnValueOnce(secondFetch),
    }
    const { rerender } = renderPage(visitsApi)
    expect(await screen.findByText('Clara Ejemplo')).toBeTruthy()

    const pageWith = (status, sessionGeneration) => (
      <AuthContext.Provider value={authValue(status, 'coordinator-1', sessionGeneration)}>
        <SchedulesPage visitsApi={visitsApi} />
      </AuthContext.Provider>
    )

    rerender(pageWith('unauthenticated', 2))
    await vi.waitFor(() => expect(screen.queryByText('Clara Ejemplo')).toBeNull())

    rerender(pageWith('authenticated', 3))
    expect(screen.queryByText('Clara Ejemplo')).toBeNull()
    expect(visitsApi.getVisits).toHaveBeenCalledTimes(2)

    resolveSecondFetch([dtoVisit({ id: 'visit-new', assistedPerson: { name: 'Sara Ejemplo' } })])
    expect(await screen.findByText('Sara Ejemplo')).toBeTruthy()
  })

  it('distingue la carga pendiente de las celdas vacías', async () => {
    let resolveFetch
    const pendingFetch = new Promise((resolve) => { resolveFetch = resolve })
    const visitsApi = { getVisits: vi.fn().mockReturnValue(pendingFetch) }
    renderPage(visitsApi)

    expect(await screen.findByText('Cargando turnos…')).toBeTruthy()
    expect(screen.getByRole('table', { name: 'Cuadrante semanal' })).toBeTruthy()
    expect(screen.getByRole('region', { name: 'Turnos por cuidador y día' }).getAttribute('aria-busy')).toBe('true')
    expect(screen.queryAllByText('Sin turnos')).toHaveLength(0)

    resolveFetch(currentWeekVisits)
    expect(await screen.findByText('Clara Ejemplo')).toBeTruthy()
    expect(screen.queryByText('Cargando turnos…')).toBeNull()
  })

  it('muestra un estado vacío distinto de la carga cuando no hay visitas', async () => {
    const visitsApi = { getVisits: vi.fn().mockResolvedValue([]) }
    renderPage(visitsApi)

    expect(await screen.findByText('No hay turnos para esta semana.')).toBeTruthy()
    expect(screen.queryByText('Cargando turnos…')).toBeNull()
    expect(screen.queryByRole('table', { name: 'Cuadrante semanal' })).toBeNull()
  })

  it('muestra el error 503 y permite reintentar hasta obtener datos', async () => {
    const visitsApi = {
      getVisits: vi.fn()
        .mockRejectedValueOnce(httpError(503, 'SERVICE_UNAVAILABLE', 'El servicio no está disponible. Inténtalo más tarde.'))
        .mockResolvedValueOnce(currentWeekVisits),
    }
    renderPage(visitsApi)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('servicio no está disponible')
    expect(screen.queryByText('Clara Ejemplo')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Clara Ejemplo')).toBeTruthy()
    expect(visitsApi.getVisits).toHaveBeenCalledTimes(2)
  })

  it('muestra los detalles del 400 sin botón de reintento', async () => {
    const visitsApi = {
      getVisits: vi.fn().mockRejectedValue(httpError(400, 'VALIDATION_ERROR', 'Revisa el periodo seleccionado.', [
        { field: 'to', message: 'El fin debe ser posterior al inicio.' },
      ])),
    }
    renderPage(visitsApi)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Revisa el periodo seleccionado.')
    expect(alert.textContent).toContain('El fin debe ser posterior al inicio.')
    expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull()
  })

  it('no ofrece reintento ante un 403 de permisos', async () => {
    const visitsApi = {
      getVisits: vi.fn().mockRejectedValue(httpError(403, 'INSUFFICIENT_ROLE', 'Sin permiso')),
    }
    renderPage(visitsApi)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('No tienes permiso para consultar los cuadrantes.')
    expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull()
    expect(visitsApi.getVisits).toHaveBeenCalledOnce()
  })

  it('convierte un DTO incumplido en error de consulta sin tumbar la pantalla', async () => {
    const invalid = [dtoVisit({ caregiver: { name: 'Ana Ejemplo' } })]
    const visitsApi = { getVisits: vi.fn().mockResolvedValue(invalid) }
    renderPage(visitsApi)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('La respuesta del servidor no es válida.')
    expect(screen.getByRole('heading', { level: 1, name: 'Cuadrantes' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Semana siguiente' })).toBeTruthy()
  })

  it('ignora éxitos y errores obsoletos durante la navegación rápida', async () => {
    let resolveStale
    let rejectStale
    const staleSuccess = new Promise((resolve) => { resolveStale = resolve })
    const staleError = new Promise((_, reject) => { rejectStale = reject })
    const visitsApi = {
      getVisits: vi.fn()
        .mockReturnValueOnce(staleError)
        .mockReturnValueOnce(staleSuccess)
        .mockResolvedValueOnce([]),
    }
    renderPage(visitsApi)

    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    expect(await screen.findByText('No hay turnos para esta semana.')).toBeTruthy()

    resolveStale(nextWeekVisits)
    rejectStale(httpError(503, 'SERVICE_UNAVAILABLE', 'El servicio no está disponible. Inténtalo más tarde.'))
    await new Promise((resolve) => { setTimeout(resolve, 0) })

    expect(screen.getByText('No hay turnos para esta semana.')).toBeTruthy()
    expect(screen.queryByText('María Ejemplo')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('muestra el error de sesión una sola vez sin reintentar por su cuenta', async () => {
    const visitsApi = {
      getVisits: vi.fn().mockRejectedValue(httpError(401, 'ACCESS_TOKEN_EXPIRED', 'Caducado')),
    }
    renderPage(visitsApi)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('La sesión no es válida.')
    expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull()
    expect(visitsApi.getVisits).toHaveBeenCalledOnce()
  })

  it('muestra los datos correctamente bajo StrictMode', async () => {
    const visitsApi = { getVisits: vi.fn().mockResolvedValue(currentWeekVisits) }
    renderPage(visitsApi, { strict: true })

    expect(await screen.findByText('Clara Ejemplo')).toBeTruthy()
    expect(visitsApi.getVisits).toHaveBeenCalled()
  })

  it('ofrece cerrar sesión y delega en el gestor de autenticación', async () => {
    const visitsApi = { getVisits: vi.fn().mockResolvedValue([]) }
    const auth = authValue()
    render(
      <AuthContext.Provider value={auth}>
        <SchedulesPage visitsApi={visitsApi} />
      </AuthContext.Provider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(auth.logout).toHaveBeenCalledOnce()
  })

  it('exige una visitsApi utilizable', () => {
    expect(() => renderPage(undefined)).toThrow(TypeError)
    expect(() => renderPage({})).toThrow(TypeError)
  })
})
