import { randomBytes, timingSafeEqual } from 'node:crypto'

const CSRF_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/

export function generateCsrfToken() {
  return randomBytes(32).toString('base64url')
}

export function isCsrfTokenFormat(token) {
  if (typeof token !== 'string' || !CSRF_TOKEN_PATTERN.test(token)) return false
  return Buffer.from(token, 'base64url').toString('base64url') === token
}

export function validateCsrfToken(presented, expected) {
  if (!isCsrfTokenFormat(presented) || !isCsrfTokenFormat(expected)) return false

  const presentedBuffer = Buffer.from(presented, 'utf8')
  const expectedBuffer = Buffer.from(expected, 'utf8')

  return presentedBuffer.length === expectedBuffer.length && timingSafeEqual(presentedBuffer, expectedBuffer)
}
