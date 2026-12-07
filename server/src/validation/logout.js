import { z } from 'zod'

import { isAccessTokenId } from '../utils/isAccessTokenId.js'

const logoutSchema = z.strictObject({ sessionId: z.string().refine(isAccessTokenId) })

export function parseLogout(body) {
  return logoutSchema.safeParse(body)
}
