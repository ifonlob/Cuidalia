import { describe, expect, it, vi } from 'vitest'

import { createClientSession, createDefaultAuthManager } from './clientAuth.js'

function fakeStorage() {
  return {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  }
}

function fakeCoordination() {
  return {
    isSupported: () => true,
    withLock: async (callback) => callback(),
    createChannel: () => ({ postMessage: () => {}, close: () => {} }),
  }
}

describe('createClientSession', () => {
  it('compone visitsApi sobre la misma instancia de cliente HTTP que la sesión', async () => {
    const session = createClientSession({ storage: fakeStorage(), coordination: fakeCoordination() })
    const get = vi.spyOn(session.httpClient, 'get').mockResolvedValue({ data: { visits: [{ id: 'visit-1' }] } })

    const visits = await session.visitsApi.getVisits({
      from: new Date('2026-12-06T23:00:00.000Z'),
      to: new Date('2026-12-13T23:00:00.000Z'),
    })

    expect(visits).toEqual([{ id: 'visit-1' }])
    expect(get).toHaveBeenCalledExactlyOnceWith('/visits', {
      params: { from: '2026-12-06T23:00:00.000Z', to: '2026-12-13T23:00:00.000Z' },
      signal: undefined,
    })
    expect(typeof session.manager.getAccessToken).toBe('function')
  })

  it('mantiene createDefaultAuthManager como delegado compatible', () => {
    const manager = createDefaultAuthManager({ storage: fakeStorage(), coordination: fakeCoordination() })

    expect(typeof manager.subscribe).toBe('function')
    expect(typeof manager.getSnapshot).toBe('function')
    expect(typeof manager.getAccessToken).toBe('function')
    expect(typeof manager.login).toBe('function')
  })
})
