import { verifyPassword } from '../utils/password.js'

// Hash ficticio público, generado una sola vez con coste 12; no pertenece a ninguna cuenta.
const dummyPasswordHash = '$2b$12$/wMQS7IevTnQQhPDJc1nkO3UNQp4SOh0VwAqb4VoUMW0X66aqtv5a'

export async function verifyLoginCredentials({ email, password }, findUserForLogin) {
  const user = await findUserForLogin(email)
  const matches = await verifyPassword(password, user == null ? dummyPasswordHash : user.passwordHash)
  return matches && user?.isActive === true ? user : null
}
