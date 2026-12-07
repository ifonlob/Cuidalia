import { describe, expect, it, vi } from 'vitest'

import { createPendingLogoutStore } from './pendingLogout.js'

function createStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: vi.fn((key) => data.get(key) ?? null),
    setItem: vi.fn((key, value) => { data.set(key, value) }),
    removeItem: vi.fn((key) => { data.delete(key) }),
    dump: () => Object.fromEntries(data),
  }
}

const sessionId = '507f1f77bcf86cd799439011'

describe('createPendingLogoutStore', () => {
  it('guarda y recupera solo el sessionId', () => {
    const storage = createStorage()
    const store = createPendingLogoutStore({ storage })

    expect(store.write(sessionId)).toBe(true)
    expect(store.read()).toEqual({ sessionId })
    expect(JSON.parse(storage.dump()['cuidalia.pendingLogout'])).toEqual({ sessionId })
    expect(storage.dump()['cuidalia.pendingLogout']).not.toMatch(/access|refresh|csrf/i)
  })

  it('limpia el indicador', () => {
    const storage = createStorage()
    const store = createPendingLogoutStore({ storage })

    store.write(sessionId)
    store.clear()

    expect(store.read()).toBeNull()
  })

  it.each([
    ['JSON inválido', '{'],
    ['sin sessionId', '{"otro":"valor"}'],
    ['sessionId inválido', '{"sessionId":"no-es-un-id"}'],
    ['null', 'null'],
  ])('ignora %s', (_name, raw) => {
    const storage = createStorage({ 'cuidalia.pendingLogout': raw })
    const store = createPendingLogoutStore({ storage })

    expect(store.read()).toBeNull()
  })

  it('rechaza escribir un identificador inválido', () => {
    const storage = createStorage()
    const store = createPendingLogoutStore({ storage })

    expect(store.write('no-es-un-id')).toBe(false)
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('no falla si el almacenamiento lanza errores', () => {
    const storage = {
      getItem: () => { throw new Error('bloqueado') },
      setItem: () => { throw new Error('bloqueado') },
      removeItem: () => { throw new Error('bloqueado') },
    }
    const store = createPendingLogoutStore({ storage })

    expect(store.read()).toBeNull()
    expect(store.write(sessionId)).toBe(false)
    expect(() => store.clear()).not.toThrow()
  })
})
