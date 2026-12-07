const STORAGE_KEY = 'cuidalia.pendingLogout'
const SESSION_ID_PATTERN = /^[a-f0-9]{24}$/i

export function createPendingLogoutStore({ storage = globalThis.sessionStorage } = {}) {
  if (!storage) {
    throw new TypeError('El almacenamiento del cierre pendiente no está disponible.')
  }

  return {
    read() {
      try {
        const raw = storage.getItem(STORAGE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw)
        if (typeof parsed?.sessionId !== 'string' || !SESSION_ID_PATTERN.test(parsed.sessionId)) {
          return null
        }
        return { sessionId: parsed.sessionId }
      } catch {
        return null
      }
    },

    write(sessionId) {
      if (typeof sessionId !== 'string' || !SESSION_ID_PATTERN.test(sessionId)) return false
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify({ sessionId }))
        return true
      } catch {
        return false
      }
    },

    clear() {
      try {
        storage.removeItem(STORAGE_KEY)
      } catch {
        // El cierre pendiente es best-effort; no debe romper la sesión.
      }
    },
  }
}
