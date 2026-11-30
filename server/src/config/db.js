import mongoose from 'mongoose'

const CONNECTION_OPTIONS = { serverSelectionTimeoutMS: 5000 }

export async function connectDB(uri) {
  await mongoose.connect(uri, CONNECTION_OPTIONS)
}

export async function disconnectDB() {
  await mongoose.disconnect()
}

export async function checkDbHealth() {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return false
  }

  try {
    await mongoose.connection.db.command({ ping: 1 })
    return true
  } catch {
    return false
  }
}
