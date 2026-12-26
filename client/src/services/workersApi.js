// Cliente HTTP del directorio de trabajadores (#222/#223).
// Espejo de visitsApi: recibe el cliente compartido y devuelve los datos
// del contrato; los errores HTTP se propagan tal cual para que la página
// los traduzca (no inventa mensajes ni permisos en esta capa).

export function createWorkersApi({ client } = {}) {
  if (
    !client ||
    typeof client.get !== 'function' ||
    typeof client.post !== 'function' ||
    typeof client.patch !== 'function'
  ) {
    throw new TypeError('createWorkersApi necesita un cliente HTTP con get, post y patch.')
  }

  return {
    async getWorkers({ q, limit, offset, includeDeactivated, signal } = {}) {
      const params = {}
      if (q !== undefined) params.q = q
      if (limit !== undefined) params.limit = limit
      if (offset !== undefined) params.offset = offset
      if (includeDeactivated !== undefined) params.includeDeactivated = includeDeactivated

      const response = await client.get('/workers', { params, signal })
      return response.data
    },

    async getWorker(id, { signal } = {}) {
      const response = await client.get(`/workers/${id}`, { signal })
      return response.data.worker
    },

    async createWorker({ name, email }) {
      const response = await client.post('/workers', { name, email })
      return response.data.worker
    },

    async updateWorker(id, { name }) {
      const response = await client.patch(`/workers/${id}`, { name })
      return response.data.worker
    },

    async deactivateWorker(id) {
      const response = await client.post(`/workers/${id}/deactivate`)
      return response.data.worker
    },

    async issueInvitation(userId) {
      const response = await client.post('/auth/invitations', { userId })
      return {
        activationUrl: response.data.activationUrl,
        expiresAt: response.data.expiresAt,
      }
    },
  }
}
