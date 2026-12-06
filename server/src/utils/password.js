import bcrypt from 'bcrypt'

import { isValidPasswordLength } from './passwordLength.js'

export async function verifyPassword(password, hash) {
  if (!isValidPasswordLength(password)) return false
  return bcrypt.compare(password, hash)
}
