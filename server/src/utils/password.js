import bcrypt from 'bcrypt'

import { isValidPasswordLength } from './passwordLength.js'

const BCRYPT_COST = 12

export async function verifyPassword(password, hash) {
  if (!isValidPasswordLength(password)) return false
  return bcrypt.compare(password, hash)
}

export async function hashPassword(password) {
  if (!isValidPasswordLength(password)) {
    throw new RangeError('La contraseña debe ser una cadena no vacía de como máximo 72 bytes UTF-8.')
  }
  return bcrypt.hash(password, BCRYPT_COST)
}
