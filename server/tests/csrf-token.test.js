import { describe, expect, it } from 'vitest'

import { generateCsrfToken, isCsrfTokenFormat, validateCsrfToken } from '../src/utils/csrfToken.js'

describe('generateCsrfToken', () => {
  it('genera 32 bytes en base64url', () => {
    const token = generateCsrfToken()

    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(Buffer.from(token, 'base64url').length).toBe(32)
    expect(Buffer.from(token, 'base64url').toString('base64url')).toBe(token)
  })

  it('genera valores distintos', () => {
    const tokens = new Set(Array.from({ length: 20 }, () => generateCsrfToken()))

    expect(tokens.size).toBe(20)
  })
})

describe('isCsrfTokenFormat', () => {
  it('acepta un token generado', () => {
    expect(isCsrfTokenFormat(generateCsrfToken())).toBe(true)
  })

  it.each([
    undefined,
    null,
    '',
    'corto',
    'a'.repeat(42),
    'a'.repeat(44),
    'a'.repeat(42) + '=',
    'a'.repeat(42) + '+',
    'a'.repeat(42) + '/',
    'ñ'.repeat(43),
  ])('rechaza %p', (value) => {
    expect(isCsrfTokenFormat(value)).toBe(false)
  })
})

describe('validateCsrfToken', () => {
  it('acepta el mismo token', () => {
    const token = generateCsrfToken()

    expect(validateCsrfToken(token, token)).toBe(true)
  })

  it('rechaza tokens distintos', () => {
    expect(validateCsrfToken(generateCsrfToken(), generateCsrfToken())).toBe(false)
  })

  it.each([
    [undefined, generateCsrfToken()],
    ['', generateCsrfToken()],
    ['incorrecto', generateCsrfToken()],
    [generateCsrfToken(), undefined],
    [generateCsrfToken(), 'incorrecto'],
  ])('rechaza %p frente a %p', (presented, expected) => {
    expect(validateCsrfToken(presented, expected)).toBe(false)
  })
})
