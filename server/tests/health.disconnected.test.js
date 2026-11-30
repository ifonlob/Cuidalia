import mongoose from 'mongoose'
import request from 'supertest'
import { describe, expect, it } from 'vitest'

import app from '../src/app.js'

describe('GET /api/health without a MongoDB connection', () => {
  it('starts without an open connection', () => {
    expect(mongoose.connection.readyState).toBe(0)
  })

  it('responds 503 with db down', async () => {
    const response = await request(app).get('/api/health')

    expect(response.status).toBe(503)
    expect(response.body).toEqual({ status: 'error', db: 'down' })
  })
})
