import { z } from 'zod'

import { isInvitationTokenFormat } from '../utils/invitationToken.js'

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/)

export const issueInvitationSchema = z.strictObject({
  userId: objectId,
})

export const activateInvitationSchema = z.strictObject({
  userId: objectId,
  token: z.string().refine(isInvitationTokenFormat),
  password: z.string()
    .refine((value) => [...value].length >= 15)
    .refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
})

export function parseIssueInvitation(body) {
  return issueInvitationSchema.safeParse(body)
}

export function parseActivateInvitation(body) {
  return activateInvitationSchema.safeParse(body)
}
