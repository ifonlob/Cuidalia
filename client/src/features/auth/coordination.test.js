import { describe, expect, it, vi } from 'vitest'

import { createCoordination } from './coordination.js'

function createLocks() {
  return {
    request: vi.fn(async (_name, callback) => callback()),
  }
}

function createChannelFactory() {
  const instances = []
  class FakeBroadcastChannel {
    constructor(name) {
      this.name = name
      this.onmessage = null
      this.postMessage = vi.fn()
      this.close = vi.fn()
      instances.push(this)
    }
  }
  return { FakeBroadcastChannel, instances }
}

describe('createCoordination', () => {
  it('detecta capacidades y ejecuta bajo el lock', async () => {
    const locks = createLocks()
    const { FakeBroadcastChannel } = createChannelFactory()
    const coordination = createCoordination({ locks, BroadcastChannelImpl: FakeBroadcastChannel })

    expect(coordination.isSupported()).toBe(true)
    await expect(coordination.withLock(async () => 'ok')).resolves.toBe('ok')
    expect(locks.request).toHaveBeenCalledWith('cuidalia-auth', expect.any(Function))
  })

  it('crea el canal y entrega solo mensajes válidos', () => {
    const locks = createLocks()
    const { FakeBroadcastChannel, instances } = createChannelFactory()
    const onMessage = vi.fn()
    const coordination = createCoordination({ locks, BroadcastChannelImpl: FakeBroadcastChannel })

    const channel = coordination.createChannel(onMessage)
    const instance = instances[0]

    instance.onmessage({ data: { type: 'logout', sessionId: '507f1f77bcf86cd799439011' } })
    instance.onmessage({ data: { type: 'otro' } })
    instance.onmessage({ data: null })

    expect(instance.name).toBe('cuidalia-auth')
    expect(onMessage).toHaveBeenCalledExactlyOnceWith({ type: 'logout', sessionId: '507f1f77bcf86cd799439011' })

    channel.postMessage({ type: 'logout' })
    channel.postMessage({ type: 'invalido' })
    expect(instance.postMessage).toHaveBeenCalledExactlyOnceWith({ type: 'logout' })

    channel.close()
    expect(instance.close).toHaveBeenCalled()
  })

  it('no permite operar sin Web Locks ni BroadcastChannel', async () => {
    const coordination = createCoordination({ locks: undefined, BroadcastChannelImpl: undefined })

    expect(coordination.isSupported()).toBe(false)
    await expect(coordination.withLock(async () => 'ok')).rejects.toThrow(/Web Locks|coordinación/i)
    expect(coordination.createChannel(() => {})).toBeNull()
  })
})
