import { connectDB, disconnectDB } from '../config/db.js'
import { seedAbsences } from './absences.js'
import { seedDemoUsers } from './demoUsers.js'
import { seedQuadrants } from './quadrants.js'

const uri = process.env.MONGODB_URI

if (!uri) {
  console.error('Falta MONGODB_URI para ejecutar el seed.')
  process.exitCode = 1
} else {
  try {
    await connectDB(uri)
    const { created, existing } = await seedDemoUsers()
    const quadrants = await seedQuadrants()
    console.log(`Seed de usuarios completado: ${created} creados, ${existing} ya existentes.`)
    console.log(
      `Seed de cuadrantes completado: ${quadrants.assistedPersons.created} personas y ${quadrants.visits.created} visitas creadas; ${quadrants.assistedPersons.existing} personas y ${quadrants.visits.existing} visitas ya existentes.`,
    )
    const absences = await seedAbsences()
    console.log(
      `Seed de bajas completado: ${absences.absences.created} bajas y ${absences.absenceVisits.created} visitas de ejemplo creadas; ${absences.absences.existing} bajas y ${absences.absenceVisits.existing} visitas ya existentes.`,
    )
  } catch {
    console.error('No se pudo completar el seed de demostración.')
    process.exitCode = 1
  } finally {
    await disconnectDB()
  }
}
