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
      status: 'error',
      message: 'Internal server error',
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
      status: 'error',
      message: 'Request error',
    })
  })

  it('delegates when the response headers were already sent', () => {
    const response = createResponse({ headersSent: true })
    const error = new Error('late error')
    const next = vi.fn()

    errorHandler(error, {}, response, next)

    expect(next).toHaveBeenCalledWith(error)
    expect(response.status).not.toHaveBeenCalled()
    expect(response.json).not.toHaveBeenCalled()
  })
})
