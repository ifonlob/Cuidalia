import { describe, expect, it, vi } from 'vitest'

import { createVisitsApi } from './visitsApi.js'

const from = new Date('2026-12-06T23:00:00.000Z')
const to = new Date('2026-12-13T23:00:00.000Z')

function createClient(response) {
  return { get: vi.fn().mockResolvedValue(response) }
}

function httpError(status, code, message) {
  const error = new Error(`Request failed with status code ${status}`)
  error.response = { status, data: { error: { code, message } } }
  return error
}

describe('createVisitsApi', () => {
  it('consulta las visitas del periodo serializando las fechas en UTC', async () => {
    const visits = [
      {
        id: '507f1f77bcf86cd799439021',
        startAt: '2026-12-06T22:00:00.000Z',
        endAt: '2026-12-07T00:00:00.000Z',
        assistedPerson: { name: 'Ana Ejemplo' },
        caregiver: { name: 'Luis Ejemplo' },
        status: 'scheduled',
      },
    ]
    const client = createClient({ data: { visits } })
    const api = createVisitsApi({ client })
    const { signal } = new AbortController()

    const result = await api.getVisits({ from, to, signal })

    expect(result).toBe(visits)
    expect(client.get).toHaveBeenCalledExactlyOnceWith('/visits', {
      params: { from: '2026-12-06T23:00:00.000Z', to: '2026-12-13T23:00:00.000Z' },
      signal,
    })
  })

  it('devuelve un array vacío cuando el periodo no tiene visitas', async () => {
    const client = createClient({ data: { visits: [] } })
    const api = createVisitsApi({ client })

    await expect(api.getVisits({ from, to })).resolves.toEqual([])
  })

  it('exige un cliente HTTP con get', () => {
    expect(() => createVisitsApi()).toThrow(TypeError)
    expect(() => createVisitsApi({ client: {} })).toThrow(TypeError)
    expect(() => createVisitsApi({ client: { get: 'no' } })).toThrow(TypeError)
  })

  it.each([
    ['falta from', { to }],
    ['falta to', { from }],
    ['from no es un Date', { from: '2026-12-06T23:00:00.000Z', to }],
    ['to no es un Date', { from, to: 123 }],
    ['from es inválido', { from: new Date('invalid'), to }],
    ['to es inválido', { from, to: new Date('invalid') }],
  ])('rechaza sin llamar al cliente cuando %s', async (_name, args) => {
    const client = createClient({ data: { visits: [] } })
    const api = createVisitsApi({ client })

    await expect(api.getVisits(args)).rejects.toBeInstanceOf(TypeError)
    expect(client.get).not.toHaveBeenCalled()
  })

  it('propaga el error de validación conservando code y details', async () => {
    const error = new Error('Request failed with status code 400')
    error.response = {
      status: 400,
      data: {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Revisa el periodo seleccionado.',
          details: [{ field: 'to', message: 'El fin debe ser posterior al inicio.' }],
        },
      },
    }
    const client = { get: vi.fn().mockRejectedValue(error) }
    const api = createVisitsApi({ client })

    await expect(api.getVisits({ from, to })).rejects.toBe(error)
  })

  it.each([
    [401, 'ACCESS_TOKEN_MISSING', 'Falta el token de acceso.'],
    [403, 'INSUFFICIENT_ROLE', 'Tu rol no permite consultar los cuadrantes.'],
    [500, 'INTERNAL_ERROR', 'Se ha producido un error inesperado.'],
    [503, 'SERVICE_UNAVAILABLE', 'El servicio no está disponible. Inténtalo más tarde.'],
  ])('propaga el error %s %s sin reintentar', async (status, code, message) => {
    const error = httpError(status, code, message)
    const client = { get: vi.fn().mockRejectedValue(error) }
    const api = createVisitsApi({ client })

    await expect(api.getVisits({ from, to })).rejects.toBe(error)
    expect(client.get).toHaveBeenCalledExactlyOnceWith('/visits', {
      params: { from: '2026-12-06T23:00:00.000Z', to: '2026-12-13T23:00:00.000Z' },
      signal: undefined,
    })
  })

  it('propaga la cancelación sin convertirla en un error del servidor', async () => {
    const error = new Error('canceled')
    error.name = 'CanceledError'
    error.code = 'ERR_CANCELED'
    const client = { get: vi.fn().mockRejectedValue(error) }
    const api = createVisitsApi({ client })

    await expect(api.getVisits({ from, to })).rejects.toBe(error)
    expect(client.get).toHaveBeenCalledOnce()
  })
})
