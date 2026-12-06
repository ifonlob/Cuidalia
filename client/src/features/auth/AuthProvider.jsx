import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'

import { AuthContext } from './authContext.js'
import { createDefaultAuthManager } from './clientAuth.js'

export function AuthProvider({ children, manager: providedManager }) {
  const [manager] = useState(() => providedManager ?? createDefaultAuthManager())

  const snapshot = useSyncExternalStore(
    manager.subscribe,
    manager.getSnapshot,
    manager.getSnapshot,
  )

  useEffect(() => {
    manager.start()
    return () => manager.close()
  }, [manager])

  const value = useMemo(() => ({
    ...snapshot,
    login: manager.login,
    logout: manager.logout,
    retry: manager.retry,
  }), [snapshot, manager])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
