import { expect, it } from 'vitest'

import { generateRefreshToken, hashRefreshToken } from '../src/utils/refreshToken.js'

it('genera refresh opacos de 32 bytes en Base64URL canónico', () => {
  const tokens = [generateRefreshToken(), generateRefreshToken()]

  for (const token of tokens) {
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/)
    const bytes = Buffer.from(token, 'base64url')
    expect(bytes).toHaveLength(32)
    expect(bytes.toString('base64url')).toBe(token)
  }
  expect(new Set(tokens).size).toBe(tokens.length)
})

it.each([
  [' YQ-_ ', '80bfcf081aba1248dd340b947f75b2801059908f7f9f84710c78067256b6ffa9'],
  ['YQ', 'f0d5f89aee8f4a48623d1c03431132a6bf5e0e29196e8bdd247bd070d4e314b0'],
])('calcula SHA-256 hexadecimal del texto literal %j', (token, expected) => {
  expect(hashRefreshToken(token)).toBe(expected)
})
