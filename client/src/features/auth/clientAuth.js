import { createAuthApi } from '../../services/authApi.js'
import { createHttpClient } from '../../services/httpClient.js'
import { createVisitsApi } from '../../services/visitsApi.js'
import { createAuthManager } from './authManager.js'
import { createCoordination } from './coordination.js'
import { createPendingLogoutStore } from './pendingLogout.js'

export function createClientSession({
  storage = globalThis.sessionStorage,
  coordination = createCoordination(),
} = {}) {
  let manager

  const httpClient = createHttpClient({
    getAccessToken: () => manager?.getAccessToken() ?? null,
    getGeneration: () => manager?.getGeneration() ?? 0,
    refreshAccessToken: (options) => manager.refreshAccessToken(options),
  })

  const api = createAuthApi({ client: httpClient })
  manager = createAuthManager({
    api,
    coordination,
    pendingLogout: createPendingLogoutStore({ storage }),
  })

  const visitsApi = createVisitsApi({ client: httpClient })

  return { manager, httpClient, visitsApi, activateAccount: (payload) => api.activate(payload) }
}

export function createDefaultAuthManager(options) {
  return createClientSession(options).manager
}
