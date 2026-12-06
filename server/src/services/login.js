import { randomBytes } from 'node:crypto'

import { loadJwtConfig } from '../config/jwt.js'
import { isAccessTokenId } from '../utils/isAccessTokenId.js'
import { issueAccessToken } from '../utils/issueAccessToken.js'
import { verifyPassword } from '../utils/password.js'
import { generateRefreshToken, hashRefreshToken } from '../utils/refreshToken.js'

// Hash ficticio público, generado una sola vez con coste 12; no pertenece a ninguna cuenta.
const dummyPasswordHash = '$2b$12$/wMQS7IevTnQQhPDJc1nkO3UNQp4SOh0VwAqb4VoUMW0X66aqtv5a'
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000

export async function verifyLoginCredentials({ email, password }, findUserForLogin) {
  const user = await findUserForLogin(email)
  const matches = await verifyPassword(password, user == null ? dummyPasswordHash : user.passwordHash)
  return matches && user?.isActive === true ? user : null
}

export function createLogin({ findUserForLogin, createSession, config = loadJwtConfig() }) {
  return async function login(credentials) {
    const user = await verifyLoginCredentials(credentials, findUserForLogin)
    if (!user) return null

    const userId = String(user._id)
    if (!isAccessTokenId(userId)) throw new Error('Identificador de usuario inválido.')

    const refreshToken = generateRefreshToken()
    const csrfToken = randomBytes(32).toString('base64url')
    const deadline = Date.now() + sessionLifetimeMs
    const session = await createSession({
      userId: user._id,
      currentRefreshHash: hashRefreshToken(refreshToken),
      csrfToken,
      expiresAt: new Date(deadline),
    })

    const sessionId = String(session?._id)
    const expiresAt = session?.expiresAt
    if (!isAccessTokenId(sessionId) || String(session?.userId) !== userId ||
        !(expiresAt instanceof Date) || expiresAt.getTime() !== deadline) {
      throw new Error('La persistencia no confirmó la sesión solicitada.')
    }

    // Si la firma falla, no se entrega el refresh; la sesión conserva su vencimiento y TTL.
    const accessToken = issueAccessToken({ userId, sessionId, expiresAt }, config)
    return {
      accessToken, csrfToken, sessionId, refreshToken, expiresAt,
      user: { id: userId, name: user.name, email: user.email, role: user.role, companyId: String(user.companyId) },
    }
  }
}
