import { createHash, randomBytes } from 'node:crypto'

const INVITATION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/

export function generateInvitationToken() {
  return randomBytes(32).toString('base64url')
}

export function isInvitationTokenFormat(token) {
  if (typeof token !== 'string' || !INVITATION_TOKEN_PATTERN.test(token)) return false
  return Buffer.from(token, 'base64url').toString('base64url') === token
}

export function hashInvitationToken(token) {
  return createHash('sha256').update(token, 'utf8').digest('hex')
}
