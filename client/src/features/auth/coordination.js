const LOCK_NAME = 'cuidalia-auth'
const CHANNEL_NAME = 'cuidalia-auth'
const MESSAGE_TYPES = new Set(['logout', 'logout-start', 'logout-pending', 'account-change'])

function isValidMessage(message) {
  return Boolean(
    message &&
      typeof message === 'object' &&
      MESSAGE_TYPES.has(message.type) &&
      (message.sessionId === undefined || typeof message.sessionId === 'string'),
  )
}

export function createCoordination({
  locks = globalThis.navigator?.locks,
  BroadcastChannelImpl = globalThis.BroadcastChannel,
} = {}) {
  const supported = Boolean(locks?.request && typeof BroadcastChannelImpl === 'function')

  return {
    isSupported() {
      return supported
    },

    withLock(callback) {
      if (!supported) {
        return Promise.reject(new Error('Web Locks no está disponible; no se puede coordinar la sesión.'))
      }
      if (typeof callback !== 'function') {
        return Promise.reject(new TypeError('withLock necesita una función.'))
      }
      return locks.request(LOCK_NAME, callback)
    },

    createChannel(onMessage) {
      if (!supported || typeof onMessage !== 'function') return null

      const channel = new BroadcastChannelImpl(CHANNEL_NAME)
      channel.onmessage = (event) => {
        if (isValidMessage(event?.data)) onMessage(event.data)
      }

      return {
        postMessage(message) {
          if (isValidMessage(message)) channel.postMessage(message)
        },
        close() {
          channel.close()
        },
      }
    },
  }
}
