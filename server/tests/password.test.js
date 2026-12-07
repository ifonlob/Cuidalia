import bcrypt from 'bcrypt'
import { describe, expect, it } from 'vitest'

import { hashPassword, verifyPassword } from '../src/utils/password.js'
import { isValidPasswordLength } from '../src/utils/passwordLength.js'

describe('isValidPasswordLength', () => {
  it('acepta una cadena no vacía de hasta 72 bytes UTF-8', () => {
    expect(isValidPasswordLength('a')).toBe(true)
    expect(isValidPasswordLength('a'.repeat(72))).toBe(true)
  })

  it('cuenta bytes UTF-8 y no caracteres', () => {
    expect(isValidPasswordLength('á'.repeat(36))).toBe(true)
    expect(isValidPasswordLength('á'.repeat(37))).toBe(false)
  })

  it('rechaza cadenas vacías, valores que no son string y más de 72 bytes', () => {
    expect(isValidPasswordLength('')).toBe(false)
    expect(isValidPasswordLength(undefined)).toBe(false)
    expect(isValidPasswordLength(null)).toBe(false)
    expect(isValidPasswordLength(12345678)).toBe(false)
    expect(isValidPasswordLength('a'.repeat(73))).toBe(false)
  })
})

describe('verifyPassword', () => {
  it('verifica una contraseña correcta', async () => {
    const hash = await bcrypt.hash('CuidaliaDemo2026!', 4)

    await expect(verifyPassword('CuidaliaDemo2026!', hash)).resolves.toBe(true)
  })

  it('rechaza una contraseña incorrecta', async () => {
    const hash = await bcrypt.hash('CuidaliaDemo2026!', 4)

    await expect(verifyPassword('otra-contraseña', hash)).resolves.toBe(false)
  })

  it('rechaza una contraseña de más de 72 bytes sin compararla', async () => {
    const hash = await bcrypt.hash('a'.repeat(72), 4)

    await expect(verifyPassword('a'.repeat(73), hash)).resolves.toBe(false)
  })
})

describe('hashPassword', () => {
  it('genera un hash de coste 12 verificable', async () => {
    const hash = await hashPassword('CuidaliaDemo2026!')

    expect(bcrypt.getRounds(hash)).toBe(12)
    await expect(bcrypt.compare('CuidaliaDemo2026!', hash)).resolves.toBe(true)
  })

  it('rechaza contraseñas de más de 72 bytes sin truncarlas', async () => {
    await expect(hashPassword('a'.repeat(73))).rejects.toThrow(RangeError)
  })

  it('no recorta ni transforma la contraseña', async () => {
    const hash = await hashPassword(' contraseña ')

    await expect(bcrypt.compare(' contraseña ', hash)).resolves.toBe(true)
    await expect(bcrypt.compare('contraseña', hash)).resolves.toBe(false)
  })
})
