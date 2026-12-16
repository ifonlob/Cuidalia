import { cleanup, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { createAuthManager } from './authManager.js'
import { AuthProvider } from './AuthProvider.jsx'
import { useAuth } from './useAuth.js'

const SESSION_ID = '507f1f77bcf86cd799439011'
const USER = { id: '507f1f77bcf86cd799439012', name: 'Persona', role: 'cuidador' }

function createManager({ supported = true } = {}) {
  const api = {
    getCsrf: vi.fn().mockResolvedValue({ data: { csrfToken: 'csrf-1', sessionId: SESSION_ID } }),
    refresh: vi.fn().mockResolvedValue({ data: { accessToken: 'access-1' } }),
    getMe: vi.fn().mockResolvedValue({ data: { user: USER } }),
    login: vi.fn(),
    logout: vi.fn(),
  }
  const coordination = {
    isSupported: () => supported,
    withLock: async (callback) => callback(),
    createChannel: () => ({ postMessage: vi.fn(), close: vi.fn() }),
  }
  const pendingLogout = { read: () => null, write: () => true, clear: () => {} }

  return { manager: createAuthManager({ api, coordination, pendingLogout }), api }
}

function Probe() {
  const auth = useAuth()
  return (
    <div>
      <span>{auth.status}</span>
      <span>{auth.user?.name ?? 'sin usuario'}</span>
      <span data-testid="keys">{Object.keys(auth).sort().join(',')}</span>
    </div>
  )
}

describe('AuthProvider', () => {
  it('expone el estado de sesión sin credenciales', async () => {
    const { manager } = createManager()

    render(
      <AuthProvider manager={manager}>
        <Probe />
      </AuthProvider>,
    )

    expect(await screen.findByText('authenticated')).toBeTruthy()
    expect(screen.getByText('Persona')).toBeTruthy()
    expect(screen.getByTestId('keys').textContent).not.toMatch(/accessToken|csrfToken|sessionId/)
  })

  it('no duplica el arranque en StrictMode', async () => {
    const { manager, api } = createManager()

    render(
      <StrictMode>
        <AuthProvider manager={manager}>
          <Probe />
        </AuthProvider>
      </StrictMode>,
    )

    expect(await screen.findByText('authenticated')).toBeTruthy()
    expect(api.getCsrf).toHaveBeenCalledOnce()
  })

  it('usa el manager de la sesión compuesta sin crear otro', async () => {
    cleanup()
    const { manager, api } = createManager()
    const session = { manager, httpClient: { get: vi.fn() }, visitsApi: { getVisits: vi.fn() } }

    render(
      <AuthProvider session={session}>
        <Probe />
      </AuthProvider>,
    )

    expect(await screen.findByText('authenticated')).toBeTruthy()
    expect(screen.getByTestId('keys').textContent).toContain('sessionGeneration')
    expect(api.getCsrf).toHaveBeenCalledOnce()
  })

  it('expone unavailable si faltan capacidades de coordinación', async () => {
    const { manager } = createManager({ supported: false })

    render(
      <AuthProvider manager={manager}>
        <Probe />
      </AuthProvider>,
    )

    expect(await screen.findByText('unavailable')).toBeTruthy()
  })
})
