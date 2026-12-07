import { createApp } from './app.js'
import { connectDB } from './config/db.js'
import { loadJwtConfig } from './config/jwt.js'
import { loadSecurityConfig } from './config/security.js'

const DEFAULT_PORT = 3000

function readPort() {
  const rawPort = process.env.PORT ?? String(DEFAULT_PORT)
  const port = Number.parseInt(rawPort, 10)

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error(`PORT no es válido: "${rawPort}". Debe ser un número entre 1 y 65535.`)
    process.exit(1)
  }

  return port
}

async function startServer() {
  let jwtConfig
  try {
    jwtConfig = loadJwtConfig()
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }

  let securityConfig
  try {
    securityConfig = loadSecurityConfig()
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }

  const app = createApp({ securityConfig, jwtConfig })

  const mongoUri = process.env.MONGODB_URI

  if (!mongoUri || !mongoUri.trim()) {
    console.error('Falta MONGODB_URI. Define la variable de entorno antes de arrancar el servidor.')
    process.exit(1)
  }

  const port = readPort()

  try {
    await connectDB(mongoUri)
  } catch (error) {
    console.error(
      `No se pudo conectar con MongoDB (${error.name}). Revisa MONGODB_URI y que la base de datos esté disponible.`,
    )
    process.exit(1)
  }

  app.listen(port, () => {
    console.log(`Servidor escuchando en el puerto ${port}.`)
  })
}

startServer()
