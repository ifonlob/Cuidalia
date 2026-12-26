import { describe, expect, it, vi } from 'vitest'

import { createWorkersApi } from './workersApi.js'

function createClient(response) {
  return {
    get: vi.fn().mockResolvedValue(response),
    post: vi.fn().mockResolvedValue(response),
    patch: vi.fn().mockResolvedValue(response),
  }
}

describe('createWorkersApi', () => {
  it('lista trabajadores pasando filtros y señal sin inventar valores', async () => {
    const data = { workers: [{ _id: 'w1' }], total: 1 }
    const client = createClient({ data })
    const api = createWorkersApi({ client })
    const { signal } = new AbortController()

    await expect(api.getWorkers({ q: 'ana', limit: 50, offset: 0, includeDeactivated: true, signal }))
      .resolves.toBe(data)
    expect(client.get).toHaveBeenCalledExactlyOnceWith('/workers', {
      params: { q: 'ana', limit: 50, offset: 0, includeDeactivated: true },
      signal,
    })
  })

  it('omite los filtros no definidos en la consulta', async () => {
    const client = createClient({ data: { workers: [], total: 0 } })
    const api = createWorkersApi({ client })

    await api.getWorkers({ limit: 50, offset: 50 })

    expect(client.get).toHaveBeenCalledExactlyOnceWith('/workers', {
      params: { limit: 50, offset: 50 },
      signal: undefined,
    })
  })

  it('consulta el detalle y devuelve el trabajador', async () => {
    const worker = { _id: 'w1', accountState: 'deactivated' }
    const client = createClient({ data: { worker } })
    const api = createWorkersApi({ client })

    await expect(api.getWorker('w1')).resolves.toBe(worker)
    expect(client.get).toHaveBeenCalledExactlyOnceWith('/workers/w1', { signal: undefined })
  })

  it('crea, edita solo el nombre y desactiva con las rutas del contrato', async () => {
    const worker = { _id: 'w1' }
    const client = createClient({ data: { worker } })
    const api = createWorkersApi({ client })

    await expect(api.createWorker({ name: 'Ana', email: 'ana@cuidalia.example' })).resolves.toBe(worker)
    expect(client.post).toHaveBeenCalledWith('/workers', { name: 'Ana', email: 'ana@cuidalia.example' })

    await api.updateWorker('w1', { name: 'Ana Nueva' })
    expect(client.patch).toHaveBeenCalledWith('/workers/w1', { name: 'Ana Nueva' })

    await api.deactivateWorker('w1')
    expect(client.post).toHaveBeenCalledWith('/workers/w1/deactivate')
  })

  it('emite la invitación por la ruta de autenticación existente', async () => {
    const data = { activationUrl: 'https://cuidalia.example/activar#u=w1&t=x', expiresAt: '2027-01-01T00:00:00.000Z' }
    const client = createClient({ data })
    const api = createWorkersApi({ client })

    await expect(api.issueInvitation('w1')).resolves.toEqual({
      activationUrl: data.activationUrl,
      expiresAt: data.expiresAt,
    })
    expect(client.post).toHaveBeenCalledWith('/auth/invitations', { userId: 'w1' })
  })

  it('exige un cliente HTTP con get, post y patch', () => {
    expect(() => createWorkersApi()).toThrow(TypeError)
    expect(() => createWorkersApi({ client: { get: vi.fn() } })).toThrow(TypeError)
  })
})
