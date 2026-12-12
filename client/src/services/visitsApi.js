export function createVisitsApi({ client } = {}) {
  return {
    async getVisits({ from, to, signal } = {}) {
      const response = await client.get('/visits', {
        params: { from: from.toISOString(), to: to.toISOString() },
        signal,
      })

      return response.data.visits
    },
  }
}
