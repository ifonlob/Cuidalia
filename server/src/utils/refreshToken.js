import { createHash, randomBytes } from 'node:crypto'

const REFRESH_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/

export function generateRefreshToken() {
  return randomBytes(32).toString('base64url')
}

export function isRefreshTokenFormat(token) {
  if (typeof token !== 'string' || !REFRESH_TOKEN_PATTERN.test(token)) return false
  return Buffer.from(token, 'base64url').toString('base64url') === token
}

export function hashRefreshToken(token) {
  return createHash('sha256').update(token, 'utf8').digest('hex')
}
