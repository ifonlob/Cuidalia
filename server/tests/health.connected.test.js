import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import app from '../src/app.js'
import { connectDB, disconnectDB } from '../src/config/db.js'

const TEST_DATABASE_URI = 'mongodb://127.0.0.1:27017/cata_test'

describe('GET /api/health with a MongoDB connection', () => {
  beforeAll(async () => {
    await connectDB(TEST_DATABASE_URI)
  })

  afterAll(async () => {
    await disconnectDB()
  })

  it('responds 200 with db up', async () => {
    const response = await request(app).get('/api/health')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ status: 'ok', db: 'up' })
  })
})
