export function createAuthApi({ client, clientHeader = 'web' } = {}) {
  if (!client || typeof client.get !== 'function' || typeof client.post !== 'function') {
    throw new TypeError('createAuthApi necesita un cliente HTTP.')
  }

  return {
    getCsrf() {
      return client.get('/auth/csrf')
    },

    refresh(csrfToken) {
      return client.post('/auth/refresh', undefined, {
        headers: { 'X-CSRF-Token': csrfToken },
      })
    },

    getMe(accessToken) {
      return client.get('/auth/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
    },

    activate({ userId, token, password }) {
      return client.post('/auth/activate', { userId, token, password }, {
        headers: { 'X-Cuidalia-Client': clientHeader },
      })
    },

    login({ email, password }) {
      return client.post('/auth/login', { email, password }, {
        headers: { 'X-Cuidalia-Client': clientHeader },
      })
    },

    logout({ sessionId, csrfToken }) {
      return client.post('/auth/logout', { sessionId }, {
        headers: { 'X-CSRF-Token': csrfToken },
      })
    },
  }
}
