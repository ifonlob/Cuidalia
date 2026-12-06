import { describe, expect, it, vi } from 'vitest'

import { createAuthManager } from './authManager.js'

const SESSION_ID = '507f1f77bcf86cd799439011'
const OTHER_SESSION_ID = '507f1f77bcf86cd799439012'
const USER = { id: '507f1f77bcf86cd799439013', name: 'Persona', role: 'cuidador', companyId: '507f1f77bcf86cd799439014' }

function httpError(status, code) {
  const error = new Error(code)
  error.response = { status, data: { error: { code } } }
  return error
}

function createApi(overrides = {}) {
  return {
    getCsrf: vi.fn().mockResolvedValue({ data: { csrfToken: 'csrf-1', sessionId: SESSION_ID } }),
    refresh: vi.fn().mockResolvedValue({ data: { accessToken: 'access-1' } }),
    getMe: vi.fn().mockResolvedValue({ data: { user: USER } }),
    login: vi.fn().mockResolvedValue({
      data: { accessToken: 'access-login', csrfToken: 'csrf-login', sessionId: SESSION_ID, user: USER },
    }),
    logout: vi.fn().mockResolvedValue({ status: 204 }),
    ...overrides,
  }
}

function createCoordination({ supported = true } = {}) {
  let channel
  const coordination = {
    isSupported: vi.fn(() => supported),
    withLock: vi.fn(async (callback) => callback()),
    createChannel: vi.fn((onMessage) => {
      channel = {
        onMessage,
        postMessage: vi.fn(),
        close: vi.fn(),
      }
      return channel
    }),
  }
  return { coordination, getChannel: () => channel }
}

function createPending(initial = null) {
  let value = initial
  return {
    read: vi.fn(() => value),
    write: vi.fn((sessionId) => { value = { sessionId }; return true }),
    clear: vi.fn(() => { value = null }),
    get value() { return value },
  }
}

function setup({ api = createApi(), coordination = createCoordination(), pending = createPending() } = {}) {
  const manager = createAuthManager({
    api,
    coordination: coordination.coordination,
    pendingLogout: pending,
  })
  return { manager, api, coordination, pending }
}

describe('createAuthManager', () => {
  it('recupera la sesión al arrancar: csrf, refresh y me', async () => {
    const { manager, api, coordination } = setup()

    await manager.start()

    expect(api.getCsrf).toHaveBeenCalledOnce()
    expect(api.refresh).toHaveBeenCalledExactlyOnceWith('csrf-1')
    expect(api.getMe).toHaveBeenCalledExactlyOnceWith('access-1')
    expect(coordination.coordination.withLock).toHaveBeenCalledOnce()
    expect(manager.getSnapshot()).toMatchObject({ status: 'authenticated', user: USER, pendingLogout: false })
    expect(manager.getAccessToken()).toBe('access-1')
  })

  it('no duplica el arranque si se llama dos veces', async () => {
    const { manager, api } = setup()

    await Promise.all([manager.start(), manager.start()])

    expect(api.getCsrf).toHaveBeenCalledOnce()
  })

  it('pasa a no autenticado si no hay sesión', async () => {
    const api = createApi({ getCsrf: vi.fn().mockRejectedValue(httpError(401, 'REFRESH_TOKEN_INVALID')) })
    const { manager } = setup({ api })

    await manager.start()

    expect(manager.getSnapshot()).toMatchObject({ status: 'unauthenticated', errorCode: 'REFRESH_TOKEN_INVALID' })
    expect(api.refresh).not.toHaveBeenCalled()
  })

  it('distingue un fallo temporal de una sesión inválida', async () => {
    const api = createApi({ getCsrf: vi.fn().mockRejectedValue(new Error('network')) })
    const { manager } = setup({ api })

    await manager.start()

    expect(manager.getSnapshot()).toMatchObject({ status: 'unavailable' })
    expect(manager.getAccessToken()).toBeNull()
  })

  it('reintenta el cierre pendiente de la misma sesión antes del refresh', async () => {
    const pending = createPending({ sessionId: SESSION_ID })
    const { manager, api, coordination } = setup({ pending })

    await manager.start()

    expect(api.logout).toHaveBeenCalledExactlyOnceWith({ sessionId: SESSION_ID, csrfToken: 'csrf-1' })
    expect(api.refresh).not.toHaveBeenCalled()
    expect(pending.clear).toHaveBeenCalled()
    expect(manager.getSnapshot()).toMatchObject({ status: 'unauthenticated', pendingLogout: false })
    expect(coordination.getChannel().postMessage).toHaveBeenCalledWith({ type: 'logout', sessionId: SESSION_ID })
  })

  it('descarta un cierre pendiente de otra sesión y recupera la actual', async () => {
    const pending = createPending({ sessionId: OTHER_SESSION_ID })
    const { manager, api } = setup({ pending })

    await manager.start()

    expect(api.logout).not.toHaveBeenCalled()
    expect(pending.clear).toHaveBeenCalled()
    expect(api.refresh).toHaveBeenCalledOnce()
    expect(manager.getSnapshot().status).toBe('authenticated')
  })

  it('ante SESSION_MISMATCH descarta solo el cierre antiguo y comprueba la sesión', async () => {
    const pending = createPending({ sessionId: SESSION_ID })
    const api = createApi({ logout: vi.fn().mockRejectedValue(httpError(409, 'SESSION_MISMATCH')) })
    const { manager } = setup({ api, pending })

    await manager.start()

    expect(pending.clear).toHaveBeenCalled()
    expect(api.refresh).toHaveBeenCalledOnce()
    expect(manager.getSnapshot().status).toBe('authenticated')
  })

  it('si el cierre pendiente falla por red, no hace refresh y conserva el indicador', async () => {
    const pending = createPending({ sessionId: SESSION_ID })
    const api = createApi({ logout: vi.fn().mockRejectedValue(new Error('network')) })
    const { manager } = setup({ api, pending })

    await manager.start()

    expect(api.refresh).not.toHaveBeenCalled()
    expect(pending.value).toEqual({ sessionId: SESSION_ID })
    expect(manager.getSnapshot()).toMatchObject({ status: 'unauthenticated', pendingLogout: true })
  })

  it('limpia la sesión ante REFRESH_TOKEN_REUSED', async () => {
    const api = createApi({ refresh: vi.fn().mockRejectedValue(httpError(401, 'REFRESH_TOKEN_REUSED')) })
    const { manager } = setup({ api })

    await manager.start()

    expect(manager.getSnapshot()).toMatchObject({ status: 'unauthenticated', errorCode: 'REFRESH_TOKEN_REUSED' })
  })

  it('login guarda la sesión, limpia el cierre pendiente y notifica el cambio', async () => {
    const pending = createPending({ sessionId: OTHER_SESSION_ID })
    const { manager, api, coordination } = setup({ pending })

    await manager.login({ email: 'a@cuidalia.example', password: 'secreta' })

    expect(api.login).toHaveBeenCalledOnce()
    expect(pending.clear).toHaveBeenCalled()
    expect(manager.getSnapshot()).toMatchObject({ status: 'authenticated', user: USER })
    expect(manager.getAccessToken()).toBe('access-login')
    expect(coordination.getChannel().postMessage).toHaveBeenCalledWith({ type: 'account-change', sessionId: SESSION_ID })
  })

  it('logout confirma, limpia y notifica', async () => {
    const { manager, api, coordination } = setup()
    await manager.start()
    const channel = coordination.getChannel()

    await manager.logout()

    expect(api.logout).toHaveBeenCalledExactlyOnceWith({ sessionId: SESSION_ID, csrfToken: 'csrf-1' })
    expect(manager.getSnapshot().status).toBe('unauthenticated')
    expect(manager.getAccessToken()).toBeNull()
    expect(channel.postMessage).toHaveBeenCalledWith({ type: 'logout-start', sessionId: SESSION_ID })
    expect(channel.postMessage).toHaveBeenCalledWith({ type: 'logout', sessionId: SESSION_ID })
  })

  it('si el logout falla por red, guarda el sessionId y no anuncia éxito', async () => {
    const api = createApi({ logout: vi.fn().mockRejectedValue(new Error('network')) })
    const pending = createPending()
    const { manager, coordination } = setup({ api, pending })
    await manager.start()

    await manager.logout()

    expect(pending.write).toHaveBeenCalledWith(SESSION_ID)
    expect(manager.getSnapshot()).toMatchObject({ status: 'unauthenticated', pendingLogout: true })
    expect(coordination.getChannel().postMessage).not.toHaveBeenCalledWith({ type: 'logout', sessionId: SESSION_ID })
  })

  it('un 409 en logout descarta el cierre y vuelve a comprobar la sesión', async () => {
    const api = createApi({ logout: vi.fn().mockRejectedValue(httpError(409, 'SESSION_MISMATCH')) })
    const pending = createPending()
    const { manager } = setup({ api, pending })
    await manager.start()
    api.getCsrf.mockClear()
    api.refresh.mockClear()
    api.getMe.mockClear()

    await manager.logout()

    expect(pending.clear).toHaveBeenCalled()
    expect(api.getCsrf).toHaveBeenCalledOnce()
    expect(api.refresh).toHaveBeenCalledOnce()
    expect(manager.getSnapshot().status).toBe('authenticated')
  })

  it('renueva el access sin cambiar la identidad', async () => {
    const { manager, api } = setup()
    await manager.start()
    api.refresh.mockResolvedValueOnce({ data: { accessToken: 'access-2' } })

    await expect(manager.refreshAccessToken()).resolves.toBe('access-2')

    expect(manager.getAccessToken()).toBe('access-2')
    expect(manager.getSnapshot().status).toBe('authenticated')
  })

  it('no recupera la sesión si la generación cambió antes de renovar', async () => {
    const { manager, api } = setup()
    await manager.start()
    const generation = manager.getGeneration()

    await manager.logout()
    api.getCsrf.mockClear()

    await expect(manager.refreshAccessToken({ generation })).rejects.toThrow(/generación/i)
    expect(api.getCsrf).not.toHaveBeenCalled()
  })

  it('descarta una respuesta de refresh que llega después del logout', async () => {
    let resolveRefresh
    const deferredRefresh = new Promise((resolve) => { resolveRefresh = resolve })
    const { manager, api } = setup()
    await manager.start()
    api.refresh.mockImplementationOnce(() => deferredRefresh)

    const refreshing = manager.refreshAccessToken()
    await vi.waitFor(() => expect(api.refresh).toHaveBeenCalledTimes(2))

    await manager.logout()
    resolveRefresh({ data: { accessToken: 'access-tarde' } })

    await expect(refreshing).rejects.toThrow(/generación/i)
    expect(manager.getAccessToken()).toBeNull()
  })

  it('respeta un 429 sin borrar la sesión', async () => {
    const { manager, api } = setup()
    await manager.start()
    api.refresh.mockRejectedValueOnce(httpError(429, 'RATE_LIMIT_EXCEEDED'))

    await expect(manager.refreshAccessToken()).rejects.toMatchObject({ response: { status: 429 } })

    expect(manager.getSnapshot().status).toBe('unavailable')
    expect(manager.getAccessToken()).toBe('access-1')
  })

  it('sin Web Locks ni BroadcastChannel no llama a la API', async () => {
    const { manager, api } = setup({ coordination: createCoordination({ supported: false }) })

    await manager.start()

    expect(api.getCsrf).not.toHaveBeenCalled()
    expect(manager.getSnapshot()).toMatchObject({ status: 'unavailable', errorCode: 'COORDINATION_UNSUPPORTED' })
  })

  it('un logout de otra pestaña invalida la sesión local', async () => {
    const { manager, coordination } = setup()
    await manager.start()
    const channel = coordination.getChannel()

    channel.onMessage({ type: 'logout', sessionId: SESSION_ID })

    expect(manager.getSnapshot().status).toBe('unauthenticated')
    expect(manager.getAccessToken()).toBeNull()
  })
})
