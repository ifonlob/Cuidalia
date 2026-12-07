import { describe, expect, it } from 'vitest'

import { normalizeEmail } from '../src/utils/normalizeEmail.js'

describe('normalizeEmail', () => {
  it('recorta espacios y convierte a minúsculas', () => {
    expect(normalizeEmail('  Ana@Example.COM ')).toBe('ana@example.com')
  })

  it('mantiene un email que ya está normalizado', () => {
    expect(normalizeEmail('ana@example.com')).toBe('ana@example.com')
  })

  it('no elimina espacios internos', () => {
    expect(normalizeEmail(' ana @example.com ')).toBe('ana @example.com')
  })
})
