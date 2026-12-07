import request from 'supertest'
import { describe, expect, it } from 'vitest'

import app from '../src/app.js'

describe('unknown routes', () => {
  it('responds 404 with a JSON body', async () => {
    const response = await request(app).get('/api/does-not-exist')

    expect(response.status).toBe(404)
    expect(response.body).toEqual({
      error: { code: 'RESOURCE_NOT_FOUND', message: expect.any(String) },
    })
  })
})
