function toIsoString(value, field) {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
    throw new TypeError(`getVisits necesita ${field} como Date válido.`)
  }

  return value.toISOString()
}

export function createVisitsApi({ client } = {}) {
  if (!client || typeof client.get !== 'function') {
    throw new TypeError('createVisitsApi necesita un cliente HTTP.')
  }

  return {
    async getVisits({ from, to, signal } = {}) {
      const response = await client.get('/visits', {
        params: { from: toIsoString(from, 'from'), to: toIsoString(to, 'to') },
        signal,
      })

      return response.data.visits
    },
  }
}
