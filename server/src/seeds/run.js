import { connectDB, disconnectDB } from '../config/db.js'
import { seedDemoUsers } from './demoUsers.js'

const uri = process.env.MONGODB_URI

if (!uri) {
  console.error('Falta MONGODB_URI para ejecutar el seed.')
  process.exitCode = 1
} else {
  try {
    await connectDB(uri)
    const { created, existing } = await seedDemoUsers()
    console.log(`Seed completado: ${created} creados, ${existing} ya existentes.`)
  } catch {
    console.error('No se pudo completar el seed de usuarios de demostración.')
    process.exitCode = 1
  } finally {
    await disconnectDB()
  }
}
