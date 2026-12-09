import { expect, it, vi } from 'vitest'

import { createAuthManager } from './authManager.js'
import { createCoordination } from './coordination.js'

const SESSION_ID = '507f1f77bcf86cd799439011'
const USER = {
  id: '507f1f77bcf86cd799439012',
  name: 'Persona',
  role: 'cuidador',
  companyId: '507f1f77bcf86cd799439013',
}

function httpError(status, code) {
  const error = new Error(code)
  error.response = { status, data: { error: { code } } }
  return error
}

function createAuthServer() {
  const state = {
    sessionId: SESSION_ID,
    csrfToken: 'csrf-1',
    currentRefreshToken: 'refresh-0',
    consumedTokens: new Set(),
    validAccessTokens: new Set(),
    active: true,
    rotations: 0,
    refreshCalls: [],
    activeRefresh: 0,
    maxActiveRefresh: 0,
    reuseDetected: false,
  }

  async function getCsrf() {
    if (!state.active) throw httpError(401, 'REFRESH_TOKEN_INVALID')
    return { data: { csrfToken: state.csrfToken, sessionId: state.sessionId } }
  }

  async function refresh(csrfToken) {
    const presented = state.currentRefreshToken
    state.refreshCalls.push({ presented, csrfToken })
    state.activeRefresh += 1
    state.maxActiveRefresh = Math.max(state.maxActiveRefresh, state.activeRefresh)
    try {
      // Deja margen para que dos pestañas sin lock lleguen a solaparse.
      await new Promise((resolve) => setTimeout(resolve, 5))

      if (!state.active) throw httpError(401, 'SESSION_REVOKED')
      if (csrfToken !== state.csrfToken) throw httpError(403, 'CSRF_INVALID')
      if (state.consumedTokens.has(presented)) {
        state.active = false
        state.reuseDetected = true
        throw httpError(401, 'REFRESH_TOKEN_REUSED')
      }
      if (presented !== state.currentRefreshToken) {
        throw httpError(401, 'REFRESH_TOKEN_INVALID')
      }

      state.consumedTokens.add(presented)
      state.currentRefreshToken = `refresh-${state.rotations + 1}`
      const accessToken = `access-${state.rotations + 1}`
      state.rotations += 1
      state.validAccessTokens.add(accessToken)
      return { data: { accessToken } }
    } finally {
      state.activeRefresh -= 1
    }
  }

  async function getMe(accessToken) {
    if (!state.active || !state.validAccessTokens.has(accessToken)) {
      throw httpError(401, 'SESSION_REVOKED')
    }
    return { data: { user: USER } }
  }

  async function logout({ sessionId, csrfToken }) {
    if (sessionId !== state.sessionId) throw httpError(409, 'SESSION_MISMATCH')
    if (csrfToken !== state.csrfToken) throw httpError(403, 'CSRF_INVALID')
    state.active = false
    return { status: 204 }
  }

  return {
    state,
    createApi: () => ({ getCsrf, refresh, getMe, logout, login: vi.fn() }),
  }
}

function createLocks({ serialize = true } = {}) {
  let tail = Promise.resolve()
  let active = 0
  let maxActive = 0

  return {
    request(_name, callback) {
      if (!serialize) {
        active += 1
        maxActive = Math.max(maxActive, active)
        return Promise.resolve().then(callback).finally(() => {
          active -= 1
        })
      }

      const run = tail.then(async () => {
        active += 1
        maxActive = Math.max(maxActive, active)
        try {
          return await callback()
        } finally {
          active -= 1
        }
      })
      tail = run.catch(() => {})
      return run
    },
    stats: () => ({ maxActive }),
  }
}

function createBroadcastBus() {
  const channels = new Set()
  const messages = []

  class FakeBroadcastChannel {
    constructor(name) {
      this.name = name
      this.onmessage = null
      channels.add(this)
    }

    postMessage(message) {
      messages.push(message)
      for (const channel of channels) {
        if (channel === this) continue
        queueMicrotask(() => channel.onmessage?.({ data: message }))
      }
    }

    close() {
      channels.delete(this)
    }
  }

  return { BroadcastChannelImpl: FakeBroadcastChannel, messages }
}

function createPendingStore() {
  let value = null
  return {
    read: () => value,
    write: (sessionId) => {
      value = { sessionId }
      return true
    },
    clear: () => {
      value = null
    },
  }
}

function createTab({ api, locks, BroadcastChannelImpl }) {
  const coordination = createCoordination({ locks, BroadcastChannelImpl })
  const manager = createAuthManager({
    api,
    coordination,
    pendingLogout: createPendingStore(),
  })
  return { manager, coordination }
}

it('serializa el arranque de dos pestañas y no reutiliza la misma huella', async () => {
  const locks = createLocks()
  const bus = createBroadcastBus()
  const server = createAuthServer()
  const tabA = createTab({
    api: server.createApi(),
    locks,
    BroadcastChannelImpl: bus.BroadcastChannelImpl,
  })
  const tabB = createTab({
    api: server.createApi(),
    locks,
    BroadcastChannelImpl: bus.BroadcastChannelImpl,
  })

  await Promise.all([tabA.manager.start(), tabB.manager.start()])

  expect(tabA.manager.getSnapshot().status).toBe('authenticated')
  expect(tabB.manager.getSnapshot().status).toBe('authenticated')
  expect(server.state.reuseDetected).toBe(false)
  expect(server.state.maxActiveRefresh).toBe(1)
  expect(locks.stats().maxActive).toBe(1)
  expect(server.state.refreshCalls.map((call) => call.presented)).toEqual([
    'refresh-0',
    'refresh-1',
  ])
  expect(server.state.rotations).toBe(2)
})

it('sin serialización, dos pestañas reutilizan la huella y revocan la sesión', async () => {
  const locks = createLocks({ serialize: false })
  const bus = createBroadcastBus()
  const server = createAuthServer()
  const tabA = createTab({
    api: server.createApi(),
    locks,
    BroadcastChannelImpl: bus.BroadcastChannelImpl,
  })
  const tabB = createTab({
    api: server.createApi(),
    locks,
    BroadcastChannelImpl: bus.BroadcastChannelImpl,
  })

  await Promise.all([tabA.manager.start(), tabB.manager.start()])

  expect(server.state.maxActiveRefresh).toBe(2)
  expect(server.state.refreshCalls.map((call) => call.presented)).toEqual([
    'refresh-0',
    'refresh-0',
  ])
  expect(server.state.reuseDetected).toBe(true)
  expect(server.state.active).toBe(false)
  expect([
    tabA.manager.getSnapshot().errorCode,
    tabB.manager.getSnapshot().errorCode,
  ]).toContain('REFRESH_TOKEN_REUSED')
})

it('propaga el logout de una pestaña a la otra sin compartir credenciales', async () => {
  const locks = createLocks()
  const bus = createBroadcastBus()
  const server = createAuthServer()
  const tabA = createTab({
    api: server.createApi(),
    locks,
    BroadcastChannelImpl: bus.BroadcastChannelImpl,
  })
  const tabB = createTab({
    api: server.createApi(),
    locks,
    BroadcastChannelImpl: bus.BroadcastChannelImpl,
  })

  await Promise.all([tabA.manager.start(), tabB.manager.start()])
  expect(tabA.manager.getSnapshot().status).toBe('authenticated')
  expect(tabB.manager.getSnapshot().status).toBe('authenticated')

  await tabA.manager.logout()

  await vi.waitFor(() => {
    expect(tabB.manager.getSnapshot().status).toBe('unauthenticated')
  })
  expect(tabA.manager.getSnapshot().status).toBe('unauthenticated')
  expect(tabB.manager.getAccessToken()).toBeNull()
  expect(server.state.active).toBe(false)
  expect(bus.messages).toEqual(expect.arrayContaining([
    { type: 'logout-start', sessionId: SESSION_ID },
    { type: 'logout', sessionId: SESSION_ID },
  ]))

  for (const message of bus.messages) {
    expect(Object.keys(message).sort()).toEqual(['sessionId', 'type'])
    expect(JSON.stringify(message)).not.toMatch(/access|csrf|refresh/i)
  }
})
