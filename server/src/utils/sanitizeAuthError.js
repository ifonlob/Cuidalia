import { mongo } from 'mongoose'

export function sanitizeAuthError(error) {
  const safe = new Error('Error interno al procesar la sesión.')
  if (error instanceof mongo.MongoNetworkError || error instanceof mongo.MongoNotConnectedError) {
    return Object.assign(safe, { status: 503, code: 'SERVICE_UNAVAILABLE' })
  }
  return safe
}
