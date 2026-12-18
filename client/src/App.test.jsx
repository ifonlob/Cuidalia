import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App.jsx'
import { AuthContext } from './features/auth/authContext.js'

function fakeAuth(overrides = {}) {
  return {
    status: 'unauthenticated',
    user: null,
    errorCode: null,
    pendingLogout: false,
    sessionGeneration: 0,
    login: vi.fn(),
    logout: vi.fn(),
    retry: vi.fn(),
    ...overrides,
  }
}

function fakeVisitsApi(overrides = {}) {
  return { getVisits: vi.fn().mockResolvedValue([]), ...overrides }
}

function renderApp({ auth = fakeAuth(), visitsApi = fakeVisitsApi() } = {}) {
  return render(
    <AuthContext.Provider value={auth}>
      <App visitsApi={visitsApi} />
    </AuthContext.Provider>,
  )
}

beforeEach(() => {
  window.history.replaceState({}, '', '/')
})

afterEach(cleanup)

describe('App', () => {
  it('sin sesión muestra el formulario de login', () => {
    renderApp()

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy()
  })

  it('sin sesión no monta Cuadrantes ni consulta la API de visitas', () => {
    const visitsApi = fakeVisitsApi()
    renderApp({ visitsApi })

    expect(screen.queryByRole('heading', { name: 'Cuadrantes' })).toBeNull()
    expect(visitsApi.getVisits).not.toHaveBeenCalled()
  })

  it('muestra un estado de espera mientras comprueba la sesión', () => {
    renderApp({ auth: fakeAuth({ status: 'checking' }) })

    expect(screen.getByRole('status').textContent).toBe('Comprobando sesión…')
  })

  it('permite reintentar cuando el servicio de sesión no está disponible', () => {
    const auth = fakeAuth({ status: 'unavailable' })
    renderApp({ auth })

    expect(screen.getByRole('alert')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(auth.retry).toHaveBeenCalledOnce()
  })

  it('el coordinador autenticado ve Cuadrantes con los datos de la API', async () => {
    window.history.replaceState({}, '', '/cuadrantes')
    const visitsApi = fakeVisitsApi()
    renderApp({
      auth: fakeAuth({ status: 'authenticated', user: { id: 'u1', role: 'coordinador' } }),
      visitsApi,
    })

    expect(await screen.findByRole('heading', { name: 'Cuadrantes' })).toBeTruthy()
    expect(await screen.findByText('No hay turnos para esta semana.')).toBeTruthy()
    expect(visitsApi.getVisits).toHaveBeenCalledOnce()
  })

  it('el cuidador autenticado ve el mensaje de permiso del 403 sin cerrar la sesión', async () => {
    window.history.replaceState({}, '', '/cuadrantes')
    const auth = fakeAuth({ status: 'authenticated', user: { id: 'u2', role: 'cuidador' } })
    const visitsApi = fakeVisitsApi({
      getVisits: vi.fn().mockRejectedValue({
        response: { status: 403, data: { error: { code: 'INSUFFICIENT_ROLE', message: 'Sin permiso' } } },
      }),
    })
    renderApp({ auth, visitsApi })

    expect(await screen.findByText('No tienes permiso para consultar los cuadrantes.')).toBeTruthy()
    expect(auth.logout).not.toHaveBeenCalled()
  })

  it('con sesión iniciada, /login redirige a Cuadrantes', async () => {
    window.history.replaceState({}, '', '/login')
    renderApp({ auth: fakeAuth({ status: 'authenticated', user: { id: 'u1', role: 'coordinador' } }) })

    expect(await screen.findByRole('heading', { name: 'Cuadrantes' })).toBeTruthy()
  })
})
