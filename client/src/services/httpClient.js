import axios from 'axios'

const AUTH_PATHS = ['/auth/login', '/auth/activate', '/auth/csrf', '/auth/refresh', '/auth/logout']

function isAuthPath(url) {
  return typeof url === 'string' && AUTH_PATHS.some((path) => url.startsWith(path))
}

function getAuthorization(config) {
  return config.headers?.get?.('Authorization') ?? config.headers?.Authorization
}

function setAuthorization(config, value) {
  if (typeof config.headers?.set === 'function') {
    config.headers.set('Authorization', value)
  } else {
    config.headers = { ...config.headers, Authorization: value }
  }
}

export function createHttpClient({
  baseURL = '/api',
  adapter,
  getAccessToken = () => null,
  getGeneration = () => 0,
  refreshAccessToken,
} = {}) {
  const client = axios.create({ baseURL, adapter })
  let refreshPromise = null

  client.interceptors.request.use((config) => {
    const generation = getGeneration()

    if (config.__retried && config.__generation !== generation) {
      return Promise.reject(new axios.CanceledError('La sesión cambió durante el reintento.'))
    }

    config.__generation = generation
    config.__authPath = isAuthPath(config.url)
    config.__accessToken = getAccessToken()

    if (!config.__authPath && config.__accessToken && !getAuthorization(config)) {
      setAuthorization(config, `Bearer ${config.__accessToken}`)
    }

    return config
  })

  client.interceptors.response.use(
    (response) => {
      if (response.config?.__generation !== undefined && response.config.__generation !== getGeneration()) {
        return Promise.reject(new axios.CanceledError('La sesión cambió antes de recibir la respuesta.'))
      }
      return response
    },
    async (error) => {
      const config = error.config
      const status = error.response?.status
      const code = error.response?.data?.error?.code

      if (!config || status !== 401 || code !== 'ACCESS_TOKEN_EXPIRED') throw error
      if (config.__authPath || config.__retried) throw error
      if (config.__generation !== getGeneration()) throw error

      const currentAccessToken = getAccessToken()

      // Otra petición ya renovó el access de la misma sesión.
      if (currentAccessToken && currentAccessToken !== config.__accessToken) {
        config.__retried = true
        setAuthorization(config, `Bearer ${currentAccessToken}`)
        return client.request(config)
      }

      if (!currentAccessToken) throw error
      if (typeof refreshAccessToken !== 'function') throw error

      if (!refreshPromise) {
        refreshPromise = Promise.resolve()
          .then(() => refreshAccessToken({ generation: config.__generation }))
          .finally(() => {
            refreshPromise = null
          })
      }

      const newAccessToken = await refreshPromise

      if (config.__generation !== getGeneration()) throw error
      if (!newAccessToken) throw error

      config.__retried = true
      setAuthorization(config, `Bearer ${newAccessToken}`)
      return client.request(config)
    },
  )

  return client
}
