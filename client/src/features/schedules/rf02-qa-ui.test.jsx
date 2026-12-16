import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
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

// Datos ficticios equivalentes a D-01, D-02 y D-03 del seed de RF-02.
const p01Visits = [
  {
    id: 'qa-d-01',
    startAt: '2026-12-06T22:00:00.000Z',
    endAt: '2026-12-07T00:00:00.000Z',
    assistedPerson: { name: 'María' },
    caregiver: { id: 'qa-cg-luis', name: 'Luis' },
    status: 'scheduled',
  },
  {
    id: 'qa-d-02',
    startAt: '2026-12-07T07:00:00.000Z',
    endAt: '2026-12-07T09:00:00.000Z',
    assistedPerson: { name: 'Jorge' },
    caregiver: { id: 'qa-cg-ana', name: 'Ana' },
    status: 'scheduled',
  },
  {
    id: 'qa-d-03',
    startAt: '2026-12-09T15:00:00.000Z',
    endAt: '2026-12-09T17:00:00.000Z',
    assistedPerson: { name: 'Lucía' },
    caregiver: { id: 'qa-cg-ana', name: 'Ana' },
    status: 'scheduled',
  },
]

// D-05: empieza exactamente en el from de P-03.
const p03Visits = [
  {
    id: 'qa-d-05',
    startAt: '2026-12-13T23:00:00.000Z',
    endAt: '2026-12-14T01:00:00.000Z',
    assistedPerson: { name: 'Carmen' },
    caregiver: { id: 'qa-cg-luis', name: 'Luis' },
    status: 'scheduled',
  },
]

function authValue({ status = 'authenticated', userId = 'user-1', role = 'coordinador' } = {}) {
  return {
    status,
    user: status === 'authenticated' ? { id: userId, name: 'Usuario Ejemplo', role } : null,
    errorCode: null,
    pendingLogout: false,
    sessionGeneration: 1,
    login: vi.fn(),
    logout: vi.fn(),
    retry: vi.fn(),
  }
}

function renderPage(visitsApi, authOptions) {
  const auth = authValue(authOptions)
  const result = render(
    <AuthContext.Provider value={auth}>
      <SchedulesPage visitsApi={visitsApi} />
    </AuthContext.Provider>,
  )
  return { ...result, auth }
}

function httpError(status, code, message, details) {
  const error = new Error(`Request failed with status code ${status}`)
  error.response = {
    status,
    data: { error: { code, message, ...(details ? { details } : {}) } },
  }
  return error
}

describe('QA UI de SchedulesPage (bloque E de RF-02)', () => {
  it('QA-RF02-35 · anuncia la carga pendiente y la distingue del vacío', async () => {
    let resolveFetch
    const pendingFetch = new Promise((resolve) => { resolveFetch = resolve })
    const visitsApi = { getVisits: vi.fn().mockReturnValue(pendingFetch) }
    renderPage(visitsApi)

    const status = await screen.findByRole('status')
    expect(status.textContent).toContain('Cargando turnos…')
    expect(screen.getByRole('region', { name: 'Turnos por cuidador y día' }).getAttribute('aria-busy')).toBe('true')
    expect(screen.queryByText('No hay turnos para esta semana.')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryAllByText('Sin turnos')).toHaveLength(0)

    resolveFetch(p01Visits)
    expect(await screen.findByRole('rowheader', { name: 'Ana' })).toBeTruthy()
    expect(screen.queryByText('Cargando turnos…')).toBeNull()
  })

  it('QA-RF02-36 · muestra el vacío de P-02 al seleccionar la semana 21–27/12', async () => {
    const visitsApi = { getVisits: vi.fn().mockResolvedValue([]) }
    renderPage(visitsApi)
    expect(await screen.findByText('7–13 de diciembre de 2026')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    expect(await screen.findByText('14–20 de diciembre de 2026')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    expect(await screen.findByText('21–27 de diciembre de 2026')).toBeTruthy()

    expect(await screen.findByText('No hay turnos para esta semana.')).toBeTruthy()
    expect(screen.queryByText('Cargando turnos…')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByRole('table', { name: 'Cuadrante semanal' })).toBeNull()
    expect(visitsApi.getVisits).toHaveBeenLastCalledWith({
      from: new Date('2026-12-20T23:00:00.000Z'),
      to: new Date('2026-12-27T23:00:00.000Z'),
      signal: expect.any(AbortSignal),
    })
  })

  it('QA-RF02-37 · presenta un fallo 500 genérico sin detalles internos', async () => {
    const visitsApi = {
      getVisits: vi.fn().mockRejectedValue(
        httpError(500, 'INTERNAL_ERROR', 'No se pudo procesar la petición.'),
      ),
    }
    renderPage(visitsApi)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('No se pudo procesar la petición.')
    expect(alert.textContent).not.toContain('INTERNAL_ERROR')
    expect(alert.textContent).not.toContain('Request failed with status code 500')
    expect(alert.textContent).not.toContain('stack')
    expect(screen.queryByRole('rowheader', { name: 'Ana' })).toBeNull()
  })

  it('QA-RF02-38 · muestra un 503 recuperable con reintento sin cerrar ni renovar la sesión', async () => {
    const visitsApi = {
      getVisits: vi.fn()
        .mockRejectedValueOnce(httpError(503, 'SERVICE_UNAVAILABLE', 'El servicio no está disponible. Inténtalo más tarde.'))
        .mockResolvedValueOnce(p01Visits),
    }
    const { auth } = renderPage(visitsApi)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('El servicio no está disponible. Inténtalo más tarde.')
    expect(screen.queryByRole('rowheader', { name: 'Ana' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('rowheader', { name: 'Ana' })).toBeTruthy()
    expect(visitsApi.getVisits).toHaveBeenCalledTimes(2)
    expect(auth.logout).not.toHaveBeenCalled()
    expect(auth.login).not.toHaveBeenCalled()
    expect(auth.retry).not.toHaveBeenCalled()
  })

  it('QA-RF02-39 · muestra el 403 de cuidador sin reintentar ni cerrar la sesión', async () => {
    const visitsApi = {
      getVisits: vi.fn().mockRejectedValue(httpError(403, 'INSUFFICIENT_ROLE', 'Sin permiso')),
    }
    const { auth } = renderPage(visitsApi, { role: 'cuidador', userId: 'caregiver-1' })

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('No tienes permiso para consultar los cuadrantes.')
    expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull()
    expect(screen.queryByRole('rowheader', { name: 'Ana' })).toBeNull()
    expect(visitsApi.getVisits).toHaveBeenCalledOnce()
    expect(auth.logout).not.toHaveBeenCalled()
    expect(auth.login).not.toHaveBeenCalled()
    expect(auth.retry).not.toHaveBeenCalled()
  })

  it('QA-RF02-40 · descarta una respuesta tardía tras cambiar de semana', async () => {
    let resolveStale
    const staleFetch = new Promise((resolve) => { resolveStale = resolve })
    const signals = []
    const visitsApi = {
      getVisits: vi.fn(({ signal }) => {
        signals.push(signal)
        return signals.length === 1 ? staleFetch : Promise.resolve(p03Visits)
      }),
    }
    renderPage(visitsApi)

    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    expect(await screen.findByText('Carmen')).toBeTruthy()
    expect(signals[0].aborted).toBe(true)

    resolveStale(p01Visits)
    await new Promise((resolve) => { setTimeout(resolve, 0) })

    expect(screen.queryByText('María')).toBeNull()
    expect(screen.getByText('Carmen')).toBeTruthy()
    expect(screen.getByText('14–20 de diciembre de 2026')).toBeTruthy()
  })

  it('QA-RF02-41 · consulta los periodos de Madrid correctos con fin exclusivo al navegar', async () => {
    const visitsApi = { getVisits: vi.fn().mockResolvedValue([]) }
    renderPage(visitsApi)

    const calls = visitsApi.getVisits.mock.calls
    await vi.waitFor(() => expect(visitsApi.getVisits).toHaveBeenCalledTimes(1))
    expect(calls[0][0].from.toISOString()).toBe('2026-12-06T23:00:00.000Z')
    expect(calls[0][0].to.toISOString()).toBe('2026-12-13T23:00:00.000Z')
    expect(screen.getByRole('button', { name: 'Esta semana' }).disabled).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    await vi.waitFor(() => expect(visitsApi.getVisits).toHaveBeenCalledTimes(2))
    expect(calls[1][0].from.toISOString()).toBe('2026-12-13T23:00:00.000Z')
    expect(calls[1][0].to.toISOString()).toBe('2026-12-20T23:00:00.000Z')
    expect(screen.getByRole('button', { name: 'Esta semana' }).disabled).toBe(false)

    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    await vi.waitFor(() => expect(visitsApi.getVisits).toHaveBeenCalledTimes(3))
    expect(calls[2][0].from.toISOString()).toBe('2026-12-20T23:00:00.000Z')
    expect(calls[2][0].to.toISOString()).toBe('2026-12-27T23:00:00.000Z')

    fireEvent.click(screen.getByRole('button', { name: 'Semana anterior' }))
    await vi.waitFor(() => expect(visitsApi.getVisits).toHaveBeenCalledTimes(4))
    expect(calls[3][0].from.toISOString()).toBe('2026-12-13T23:00:00.000Z')
    expect(calls[3][0].to.toISOString()).toBe('2026-12-20T23:00:00.000Z')

    fireEvent.click(screen.getByRole('button', { name: 'Esta semana' }))
    await vi.waitFor(() => expect(visitsApi.getVisits).toHaveBeenCalledTimes(5))
    expect(calls[4][0].from.toISOString()).toBe('2026-12-06T23:00:00.000Z')
    expect(calls[4][0].to.toISOString()).toBe('2026-12-13T23:00:00.000Z')
    expect(screen.getByRole('button', { name: 'Esta semana' }).disabled).toBe(true)
  })

  it('QA-RF02-42 · conserva la semántica accesible del selector y la tabla', async () => {
    const visitsApi = { getVisits: vi.fn().mockResolvedValue(p01Visits) }
    renderPage(visitsApi)
    expect(await screen.findByRole('rowheader', { name: 'Ana' })).toBeTruthy()

    expect(screen.getByRole('heading', { level: 1, name: 'Cuadrantes' })).toBeTruthy()
    expect(screen.getByRole('group', { name: 'Semana' })).toBeTruthy()
    const previousButton = screen.getByRole('button', { name: 'Semana anterior' })
    const nextButton = screen.getByRole('button', { name: 'Semana siguiente' })
    const currentWeekButton = screen.getByRole('button', { name: 'Esta semana' })
    for (const button of [previousButton, nextButton, currentWeekButton]) {
      expect(button.getAttribute('type')).toBe('button')
    }
    expect(previousButton.querySelector('svg').getAttribute('aria-hidden')).toBe('true')
    expect(nextButton.querySelector('svg').getAttribute('aria-hidden')).toBe('true')

    const region = screen.getByRole('region', { name: 'Turnos por cuidador y día' })
    expect(region.getAttribute('tabindex')).toBe('0')
    expect(region.getAttribute('aria-busy')).toBe('false')
    const table = screen.getByRole('table', { name: 'Cuadrante semanal' })
    expect(within(table).getByText('Cuadrante semanal')).toBeTruthy()
    expect(within(table).getAllByRole('columnheader')).toHaveLength(8)
    expect(within(table).getAllByRole('rowheader')).toHaveLength(2)
  })
})
