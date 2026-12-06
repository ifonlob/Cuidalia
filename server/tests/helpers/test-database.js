import mongoose from 'mongoose'

import { connectDB, disconnectDB } from '../../src/config/db.js'

const DEFAULT_TEST_BASE_URI = 'mongodb://127.0.0.1:27017'
const DATABASE_PREFIX = 'cuidalia_test_136_'

export async function connectTestDatabase(name) {
  if (typeof name !== 'string' || !/^[a-z0-9_]+$/.test(name)) {
    throw new Error('Nombre de base de pruebas no permitido.')
  }

  const baseUri = (process.env.MONGODB_TEST_URI ?? DEFAULT_TEST_BASE_URI).replace(/\/+$/, '')
  await connectDB(`${baseUri}/${DATABASE_PREFIX}${name}`)

  if (!mongoose.connection.name.startsWith(DATABASE_PREFIX)) {
    throw new Error('La base de pruebas no usa el prefijo aislado esperado.')
  }

  await mongoose.connection.dropDatabase()
}

export async function disconnectTestDatabase() {
  await mongoose.connection.dropDatabase()
  await disconnectDB()
}

export async function clearCollections(...models) {
  await Promise.all(models.map((model) => model.deleteMany({})))
}
