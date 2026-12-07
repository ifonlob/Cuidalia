import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from './httpClient.js'

function response(config, status, data) {
  return {
    data,
    status,
    statusText: status >= 400 ? 'Error' : 'OK',
    headers: {},
    config,
    request: {},
  }
}

function expired(config) {
  return response(config, 401, { error: { code: 'ACCESS_TOKEN_EXPIRED', message: 'Caducado' } })
}

function ok(config, data = { ok: true }) {
  return response(config, 200, data)
}

function createAdapter(handler) {
  return vi.fn(async (config) => {
    const result = await handler(config)
    if (result.status >= 400) {
      const error = new Error(`Request failed with status code ${result.status}`)
      error.config = config
      error.response = result
      error.isAxiosError = true
      throw error
    }
    return result
  })
}

function authorization(config) {
  return config.headers?.get?.('Authorization') ?? config.headers?.Authorization
}

describe('createHttpClient', () => {
  it('añade bearer a las peticiones protegidas y no a las de autenticación', async () => {
    const adapter = createAdapter(async (config) => ok(config))
    const client = createHttpClient({ adapter, getAccessToken: () => 'access-1', getGeneration: () => 1 })

    await client.get('/visitas')
    await client.get('/auth/csrf')

    expect(authorization(adapter.mock.calls[0][0])).toBe('Bearer access-1')
    expect(authorization(adapter.mock.calls[1][0])).toBeUndefined()
  })

  it('renueva ante ACCESS_TOKEN_EXPIRED y reintenta una sola vez', async () => {
    let attempts = 0
    const adapter = createAdapter(async (config) => {
      attempts += 1
      return attempts === 1 ? expired(config) : ok(config)
    })
    const refreshAccessToken = vi.fn().mockResolvedValue('access-2')
    const client = createHttpClient({
      adapter,
      getAccessToken: () => 'access-1',
      getGeneration: () => 1,
      refreshAccessToken,
    })

    const result = await client.get('/visitas')

    expect(result.status).toBe(200)
    expect(refreshAccessToken).toHaveBeenCalledOnce()
    expect(adapter).toHaveBeenCalledTimes(2)
    expect(authorization(adapter.mock.calls[1][0])).toBe('Bearer access-2')
  })

  it('comparte una sola renovación entre peticiones concurrentes', async () => {
    let attempts = 0
    let resolveRefresh
    const refreshAccessToken = vi.fn(() => new Promise((resolve) => { resolveRefresh = resolve }))
    const adapter = createAdapter(async (config) => {
      attempts += 1
      return attempts <= 2 ? expired(config) : ok(config)
    })
    const client = createHttpClient({
      adapter,
      getAccessToken: () => 'access-1',
      getGeneration: () => 1,
      refreshAccessToken,
    })

    const first = client.get('/visitas')
    const second = client.get('/usuarios')

    await vi.waitFor(() => expect(refreshAccessToken).toHaveBeenCalledOnce())
    resolveRefresh('access-2')

    await expect(first).resolves.toMatchObject({ status: 200 })
    await expect(second).resolves.toMatchObject({ status: 200 })
    expect(refreshAccessToken).toHaveBeenCalledOnce()
  })

  it('no entra en bucle si el reintento vuelve a caducar', async () => {
    const adapter = createAdapter(async (config) => expired(config))
    const refreshAccessToken = vi.fn().mockResolvedValue('access-2')
    const client = createHttpClient({
      adapter,
      getAccessToken: () => 'access-1',
      getGeneration: () => 1,
      refreshAccessToken,
    })

    await expect(client.get('/visitas')).rejects.toMatchObject({ response: { status: 401 } })
    expect(adapter).toHaveBeenCalledTimes(2)
    expect(refreshAccessToken).toHaveBeenCalledOnce()
  })

  it.each([
    ['403', 403, 'INSUFFICIENT_ROLE'],
    ['401 distinto', 401, 'SESSION_INVALID'],
  ])('no renueva con %s', async (_name, status, code) => {
    const adapter = createAdapter(async (config) => response(config, status, { error: { code } }))
    const refreshAccessToken = vi.fn()
    const client = createHttpClient({
      adapter,
      getAccessToken: () => 'access-1',
      getGeneration: () => 1,
      refreshAccessToken,
    })

    await expect(client.get('/visitas')).rejects.toMatchObject({ response: { status } })
    expect(refreshAccessToken).not.toHaveBeenCalled()
  })

  it('no renueva en login, csrf, refresh ni logout', async () => {
    const adapter = createAdapter(async (config) => expired(config))
    const refreshAccessToken = vi.fn()
    const client = createHttpClient({
      adapter,
      getAccessToken: () => 'access-1',
      getGeneration: () => 1,
      refreshAccessToken,
    })

    await expect(client.post('/auth/login')).rejects.toMatchObject({ response: { status: 401 } })
    await expect(client.get('/auth/csrf')).rejects.toMatchObject({ response: { status: 401 } })
    await expect(client.post('/auth/refresh')).rejects.toMatchObject({ response: { status: 401 } })
    await expect(client.post('/auth/logout')).rejects.toMatchObject({ response: { status: 401 } })

    expect(refreshAccessToken).not.toHaveBeenCalled()
  })

  it('no reintenta si la generación cambió durante la petición', async () => {
    let generation = 1
    const adapter = createAdapter(async (config) => {
      generation = 2
      return expired(config)
    })
    const refreshAccessToken = vi.fn()
    const client = createHttpClient({
      adapter,
      getAccessToken: () => 'access-1',
      getGeneration: () => generation,
      refreshAccessToken,
    })

    await expect(client.get('/visitas')).rejects.toMatchObject({ response: { status: 401 } })
    expect(refreshAccessToken).not.toHaveBeenCalled()
  })

  it('descarta una respuesta correcta si la generación cambió', async () => {
    let generation = 1
    const adapter = createAdapter(async (config) => {
      generation = 2
      return ok(config)
    })
    const client = createHttpClient({
      adapter,
      getAccessToken: () => 'access-1',
      getGeneration: () => generation,
    })

    await expect(client.get('/visitas')).rejects.toThrow(/sesión cambió/i)
  })

  it('reutiliza el access nuevo si ya se renovó en otra petición', async () => {
    let accessToken = 'access-1'
    let attempts = 0
    const adapter = createAdapter(async (config) => {
      attempts += 1
      if (attempts === 1) {
        accessToken = 'access-2'
        return expired(config)
      }
      return ok(config)
    })
    const refreshAccessToken = vi.fn()
    const client = createHttpClient({
      adapter,
      getAccessToken: () => accessToken,
      getGeneration: () => 1,
      refreshAccessToken,
    })

    const result = await client.get('/visitas')

    expect(result.status).toBe(200)
    expect(adapter).toHaveBeenCalledTimes(2)
    expect(authorization(adapter.mock.calls[1][0])).toBe('Bearer access-2')
    expect(refreshAccessToken).not.toHaveBeenCalled()
  })
})
