const SESSION_END_CODES = new Set([
  'INVALID_CREDENTIALS',
  'ACCESS_TOKEN_MISSING',
  'ACCESS_TOKEN_INVALID',
  'SESSION_INVALID',
  'SESSION_EXPIRED',
  'SESSION_REVOKED',
  'REFRESH_TOKEN_INVALID',
  'REFRESH_TOKEN_REUSED',
  'SESSION_ROTATION_LIMIT_REACHED',
])

function errorCode(error) {
  return error?.response?.data?.error?.code ?? null
}

function isSessionEnd(error) {
  return SESSION_END_CODES.has(errorCode(error))
}

function isTemporary(error) {
  const status = error?.response?.status
  return !error?.response || status === 429 || status >= 500
}

export function createAuthManager({ api, coordination, pendingLogout } = {}) {
  if (!api || !coordination || !pendingLogout) {
    throw new TypeError('El gestor de sesión necesita api, coordination y pendingLogout.')
  }

  let snapshot = Object.freeze({
    status: 'checking',
    user: null,
    errorCode: null,
    pendingLogout: false,
  })
  let session = Object.freeze({
    accessToken: null,
    csrfToken: null,
    sessionId: null,
    generation: 0,
  })
  const listeners = new Set()
  let startupPromise = null
  let channel = null

  function emit(patch) {
    snapshot = Object.freeze({ ...snapshot, ...patch })
    for (const listener of listeners) listener()
  }

  function subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  function getSnapshot() {
    return snapshot
  }

  function getAccessToken() {
    return session.accessToken
  }

  function getGeneration() {
    return session.generation
  }

  function getSession() {
    return { ...session }
  }

  function incrementGeneration() {
    session = Object.freeze({ ...session, generation: session.generation + 1 })
  }

  function clearSession({ errorCode: code = null, pending = false } = {}) {
    incrementGeneration()
    session = Object.freeze({
      ...session,
      accessToken: null,
      csrfToken: null,
      sessionId: null,
    })
    emit({ status: 'unauthenticated', user: null, errorCode: code, pendingLogout: pending })
  }

  function applySession({ accessToken, csrfToken, sessionId, user }) {
    session = Object.freeze({ ...session, accessToken, csrfToken, sessionId })
    emit({ status: 'authenticated', user, errorCode: null, pendingLogout: false })
  }

  function setUnavailable(code = null) {
    emit({ status: 'unavailable', errorCode: code })
  }

  function ensureChannel() {
    if (!channel && coordination.isSupported()) {
      channel = coordination.createChannel(handleMessage)
    }
    return channel
  }

  function broadcast(message) {
    channel?.postMessage(message)
  }

  function handleMessage(message) {
    if (message.type === 'account-change') {
      incrementGeneration()
      session = Object.freeze({ ...session, accessToken: null, csrfToken: null, sessionId: null })
      emit({ status: 'checking', user: null, errorCode: null, pendingLogout: false })
      start().catch(() => {})
      return
    }

    if (message.type === 'logout' || message.type === 'logout-start' || message.type === 'logout-pending') {
      pendingLogout.clear()
      clearSession()
    }
  }

  async function recoverLocked() {
    const generation = session.generation
    const csrfResponse = await api.getCsrf()
    const { csrfToken, sessionId } = csrfResponse.data

    session = Object.freeze({ ...session, csrfToken, sessionId })

    const pending = pendingLogout.read()
    if (pending) {
      if (pending.sessionId === sessionId) {
        try {
          await api.logout({ sessionId, csrfToken })
          pendingLogout.clear()
          clearSession()
          broadcast({ type: 'logout', sessionId })
          return
        } catch (error) {
          if (errorCode(error) === 'SESSION_MISMATCH') {
            pendingLogout.clear()
          } else {
            const stored = pendingLogout.write(sessionId)
            clearSession({
              errorCode: errorCode(error) ?? 'LOGOUT_UNCONFIRMED',
              pending: stored,
            })
            throw error
          }
        }
      } else {
        pendingLogout.clear()
      }
    }

    const refreshResponse = await api.refresh(csrfToken)
    const accessToken = refreshResponse.data.accessToken
    const meResponse = await api.getMe(accessToken)

    if (session.generation !== generation) return

    applySession({
      accessToken,
      csrfToken,
      sessionId,
      user: meResponse.data.user,
    })
  }

  function handleRecoveryError(error) {
    if (snapshot.status === 'unauthenticated') return

    const code = errorCode(error)
    if (isSessionEnd(error)) {
      clearSession({ errorCode: code })
    } else if (isTemporary(error)) {
      setUnavailable(code ?? 'NETWORK_ERROR')
    } else {
      clearSession({ errorCode: code ?? 'AUTH_ERROR' })
    }
  }

  function start() {
    ensureChannel()

    if (!coordination.isSupported()) {
      setUnavailable('COORDINATION_UNSUPPORTED')
      return Promise.resolve()
    }
    if (startupPromise) return startupPromise
    if (snapshot.status === 'authenticated') return Promise.resolve()

    startupPromise = (async () => {
      try {
        await coordination.withLock(recoverLocked)
      } catch (error) {
        handleRecoveryError(error)
      }
    })().finally(() => {
      startupPromise = null
    })

    return startupPromise
  }

  async function login(credentials) {
    ensureChannel()
    if (!coordination.isSupported()) {
      throw new Error('COORDINATION_UNSUPPORTED')
    }

    return coordination.withLock(async () => {
      incrementGeneration()
      try {
        const response = await api.login(credentials)
        pendingLogout.clear()
        applySession(response.data)
        broadcast({ type: 'account-change', sessionId: response.data.sessionId })
        return response.data.user
      } catch (error) {
        clearSession({ errorCode: errorCode(error) })
        throw error
      }
    })
  }

  async function logout() {
    ensureChannel()
    if (!coordination.isSupported()) {
      throw new Error('COORDINATION_UNSUPPORTED')
    }

    const sessionId = session.sessionId
    const csrfToken = session.csrfToken

    if (!sessionId || !csrfToken) {
      pendingLogout.clear()
      clearSession()
      return
    }

    incrementGeneration()
    session = Object.freeze({
      ...session,
      accessToken: null,
      csrfToken: null,
      sessionId: null,
    })
    emit({ status: 'unauthenticated', user: null, errorCode: null, pendingLogout: false })
    broadcast({ type: 'logout-start', sessionId })

    try {
      await coordination.withLock(() => api.logout({ sessionId, csrfToken }))
      pendingLogout.clear()
      broadcast({ type: 'logout', sessionId })
      clearSession()
    } catch (error) {
      if (errorCode(error) === 'SESSION_MISMATCH') {
        pendingLogout.clear()
        try {
          await coordination.withLock(recoverLocked)
        } catch (recoveryError) {
          handleRecoveryError(recoveryError)
        }
        return
      }

      if (isSessionEnd(error)) {
        pendingLogout.clear()
        clearSession({ errorCode: errorCode(error) })
        return
      }

      const stored = pendingLogout.write(sessionId)
      clearSession({
        errorCode: errorCode(error) ?? 'LOGOUT_UNCONFIRMED',
        pending: stored,
      })
      broadcast({ type: 'logout-pending', sessionId })
    }
  }

  async function refreshAccessToken({ generation } = {}) {
    ensureChannel()
    if (!coordination.isSupported()) {
      throw new Error('COORDINATION_UNSUPPORTED')
    }

    const requestedGeneration = generation ?? session.generation

    return coordination.withLock(async () => {
      if (session.generation !== requestedGeneration) {
        throw new Error('La generación de sesión cambió antes de renovar.')
      }

      if (!session.sessionId || !session.csrfToken) {
        await recoverLocked()
        return session.accessToken
      }

      try {
        const response = await api.refresh(session.csrfToken)
        if (session.generation !== requestedGeneration) {
          throw new Error('La generación de sesión cambió durante la renovación.')
        }
        session = Object.freeze({ ...session, accessToken: response.data.accessToken })
        emit({ status: 'authenticated', user: snapshot.user, errorCode: null, pendingLogout: false })
        return session.accessToken
      } catch (error) {
        if (isSessionEnd(error)) {
          clearSession({ errorCode: errorCode(error) })
          throw error
        }
        if (isTemporary(error)) {
          setUnavailable(errorCode(error) ?? 'NETWORK_ERROR')
          throw error
        }
        throw error
      }
    })
  }

  function retry() {
    return start()
  }

  function close() {
    channel?.close()
    channel = null
  }

  return {
    subscribe,
    getSnapshot,
    getAccessToken,
    getGeneration,
    getSession,
    isSupported: () => coordination.isSupported(),
    start,
    retry,
    login,
    logout,
    refreshAccessToken,
    close,
  }
}
