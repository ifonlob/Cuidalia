import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AuthContext } from './authContext.js'
import LoginPage from './LoginPage.jsx'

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

function renderLogin(auth) {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthContext.Provider value={auth}>
        <LoginPage />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

function fillCredentials({ email = 'coord@example.test', password = 'secreta' } = {}) {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: password } })
}

afterEach(cleanup)

describe('LoginPage', () => {
  it('muestra el formulario de acceso con campos accesibles', () => {
    renderLogin(fakeAuth())

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy()
    expect(screen.getByLabelText('Email').getAttribute('type')).toBe('email')
    expect(screen.getByLabelText('Contraseña').getAttribute('type')).toBe('password')
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeTruthy()
  })

  it('envía las credenciales al gestor de sesión', async () => {
    const auth = fakeAuth()
    auth.login.mockResolvedValue({ id: 'u1', role: 'coordinador' })
    renderLogin(auth)

    fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    await waitFor(() => {
      expect(auth.login).toHaveBeenCalledWith({ email: 'coord@example.test', password: 'secreta' })
    })
  })

  it('muestra el error de credenciales incorrectas ante un 401', async () => {
    const auth = fakeAuth()
    auth.login.mockRejectedValue({ response: { status: 401, data: { error: { code: 'INVALID_CREDENTIALS' } } } })
    renderLogin(auth)

    fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Email o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.',
    )
  })

  it('muestra el error de servicio no disponible ante un 503', async () => {
    const auth = fakeAuth()
    auth.login.mockRejectedValue({ response: { status: 503, data: { error: { code: 'SERVICE_UNAVAILABLE' } } } })
    renderLogin(auth)

    fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect((await screen.findByRole('alert')).textContent).toBe(
      'El servicio no está disponible. Inténtalo más tarde.',
    )
  })

  it('muestra el bloqueo temporal ante un 429', async () => {
    const auth = fakeAuth()
    auth.login.mockRejectedValue({ response: { status: 429, data: { error: { code: 'RATE_LIMITED' } } } })
    renderLogin(auth)

    fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Demasiados intentos. Espera un momento antes de volver a intentarlo.',
    )
  })

  it('asocia el error a ambos campos y no registra las credenciales', async () => {
    const auth = fakeAuth()
    auth.login.mockRejectedValue({ response: { status: 401, data: { error: { code: 'INVALID_CREDENTIALS' } } } })
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    renderLogin(auth)

    fillCredentials({ password: 'secreta-no-registrar' })
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).not.toContain('secreta-no-registrar')
    expect(screen.getByLabelText('Email').getAttribute('aria-describedby')).toBe(alert.id)
    expect(screen.getByLabelText('Contraseña').getAttribute('aria-describedby')).toBe(alert.id)
    const registrada = [...consoleSpy.mock.calls, ...logSpy.mock.calls]
      .map((call) => call.join(' '))
      .join(' ')
    expect(registrada).not.toContain('secreta-no-registrar')
    consoleSpy.mockRestore()
    logSpy.mockRestore()
  })

  it('permite recorrer los controles con foco en orden lógico', () => {
    renderLogin(fakeAuth())

    const email = screen.getByLabelText('Email')
    const password = screen.getByLabelText('Contraseña')
    const button = screen.getByRole('button', { name: 'Iniciar sesión' })

    email.focus()
    expect(document.activeElement).toBe(email)
    password.focus()
    expect(document.activeElement).toBe(password)
    button.focus()
    expect(document.activeElement).toBe(button)

    for (const control of [email, password, button]) {
      expect(control.tabIndex).toBeGreaterThanOrEqual(0)
    }
  })

  it('deshabilita el botón mientras envía y lo restaura al terminar', async () => {
    const auth = fakeAuth()
    let resolveLogin
    auth.login.mockReturnValue(new Promise((resolve) => { resolveLogin = resolve }))
    renderLogin(auth)

    fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    const button = screen.getByRole('button', { name: 'Iniciando sesión…' })
    expect(button.disabled).toBe(true)

    resolveLogin()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Iniciar sesión' }).disabled).toBe(false))
  })
})
