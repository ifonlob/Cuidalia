import { describe, expect, it, vi } from 'vitest'

import { createAuthApi } from './authApi.js'

function createClient() {
  return {
    get: vi.fn().mockResolvedValue({ data: {} }),
    post: vi.fn().mockResolvedValue({ data: {} }),
  }
}

describe('createAuthApi', () => {
  it('recupera el CSRF', async () => {
    const client = createClient()
    const api = createAuthApi({ client })

    await api.getCsrf()

    expect(client.get).toHaveBeenCalledExactlyOnceWith('/auth/csrf')
  })

  it('renueva con cookie y CSRF, sin cuerpo ni bearer', async () => {
    const client = createClient()
    const api = createAuthApi({ client })

    await api.refresh('csrf-1')

    expect(client.post).toHaveBeenCalledExactlyOnceWith('/auth/refresh', undefined, {
      headers: { 'X-CSRF-Token': 'csrf-1' },
    })
  })

  it('consulta el usuario con bearer', async () => {
    const client = createClient()
    const api = createAuthApi({ client })

    await api.getMe('access-1')

    expect(client.get).toHaveBeenCalledExactlyOnceWith('/auth/me', {
      headers: { Authorization: 'Bearer access-1' },
    })
  })

  it('hace login con la cabecera de cliente y sin CSRF', async () => {
    const client = createClient()
    const api = createAuthApi({ client })

    await api.login({ email: 'a@cuidalia.example', password: 'secreta' })

    expect(client.post).toHaveBeenCalledExactlyOnceWith(
      '/auth/login',
      { email: 'a@cuidalia.example', password: 'secreta' },
      { headers: { 'X-Cuidalia-Client': 'web' } },
    )
  })

  it('hace logout con sessionId y CSRF, sin bearer', async () => {
    const client = createClient()
    const api = createAuthApi({ client })
    const sessionId = '507f1f77bcf86cd799439011'

    await api.logout({ sessionId, csrfToken: 'csrf-1' })

    expect(client.post).toHaveBeenCalledExactlyOnceWith('/auth/logout', { sessionId }, {
      headers: { 'X-CSRF-Token': 'csrf-1' },
    })
  })
})
