import { afterEach, describe, expect, it, vi } from 'vitest'

import { errorHandler } from '../src/middlewares/errorHandler.js'

function createResponse({ headersSent = false } = {}) {
  const response = {
    headersSent,
    status: vi.fn(),
    json: vi.fn(),
  }

  response.status.mockReturnValue(response)

  return response
}

describe('errorHandler', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('responds 500 without exposing the original error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = createResponse()
    const error = new Error('internal database detail')

    errorHandler(error, {}, response, vi.fn())

    expect(response.status).toHaveBeenCalledWith(500)
    expect(response.json).toHaveBeenCalledWith({
      error: { code: 'INTERNAL_ERROR', message: expect.any(String) },
    })
    expect(JSON.stringify(response.json.mock.calls[0][0])).not.toContain(
      'internal database detail',
    )
  })

  it('uses err.status for client errors', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = createResponse()
    const error = Object.assign(new Error('bad request'), { status: 400 })

    errorHandler(error, {}, response, vi.fn())

    expect(response.status).toHaveBeenCalledWith(400)
    expect(response.json).toHaveBeenCalledWith({
      error: { code: 'VALIDATION_ERROR', message: expect.any(String) },
    })
  })

  it.each([
    [401, 'SESSION_INVALID'],
    [403, 'INSUFFICIENT_ROLE'],
    [404, 'RESOURCE_NOT_FOUND'],
    [409, 'RESOURCE_STATE_CONFLICT'],
    [409, 'SESSION_MISMATCH'],
  ])('conserva el código público %s %s sin exponer el mensaje original', (status, code) => {
    const response = createResponse()
    const error = Object.assign(new Error('Detalle privado'), { status, code, details: { private: true } })

    errorHandler(error, {}, response, vi.fn())

    expect(response.status).toHaveBeenCalledWith(status)
    expect(response.json).toHaveBeenCalledWith({ error: { code, message: expect.any(String) } })
    expect(JSON.stringify(response.json.mock.calls[0][0])).not.toContain('Detalle privado')
  })

  it.each([undefined, 'SESSION_MISMATCH', 'DB_PRIVATE_CODE'])('no publica un 403 sin código público compatible (%s)', (code) => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = createResponse()
    errorHandler(Object.assign(new Error('Detalle privado'), { status: 403, code }), {}, response, vi.fn())

    expect(response.status).toHaveBeenCalledWith(500)
    expect(response.json).toHaveBeenCalledWith({ error: { code: 'INTERNAL_ERROR', message: expect.any(String) } })
  })

  it('delegates a sanitized error when the response headers were already sent', () => {
    const response = createResponse({ headersSent: true })
    const error = Object.assign(new Error('Detalle privado de la respuesta'), { status: 401 })
    const next = vi.fn()

    errorHandler(error, {}, response, next)

    expect(next).toHaveBeenCalledExactlyOnceWith(expect.any(Error))
    const [[delegated]] = next.mock.calls
    expect(delegated.message).toBe('Error interno al procesar una petición.')
    expect(delegated.stack).not.toContain(error.message)
    expect(delegated.status).toBeUndefined()
    expect(delegated.cause).toBeUndefined()
    expect(response.status).not.toHaveBeenCalled()
    expect(response.json).not.toHaveBeenCalled()
  })
})
