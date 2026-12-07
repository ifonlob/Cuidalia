import { createAuthApi } from '../../services/authApi.js'
import { createHttpClient } from '../../services/httpClient.js'
import { createAuthManager } from './authManager.js'
import { createCoordination } from './coordination.js'
import { createPendingLogoutStore } from './pendingLogout.js'

export function createDefaultAuthManager({
  storage = globalThis.sessionStorage,
  coordination = createCoordination(),
} = {}) {
  let manager

  const client = createHttpClient({
    getAccessToken: () => manager?.getAccessToken() ?? null,
    getGeneration: () => manager?.getGeneration() ?? 0,
    refreshAccessToken: (options) => manager.refreshAccessToken(options),
  })

  const api = createAuthApi({ client })
  manager = createAuthManager({
    api,
    coordination,
    pendingLogout: createPendingLogoutStore({ storage }),
  })

  return manager
}
