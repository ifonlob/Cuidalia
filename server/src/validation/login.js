import { z } from 'zod'

import { normalizeEmail } from '../utils/normalizeEmail.js'
import { isValidPasswordLength } from '../utils/passwordLength.js'

const loginSchema = z.strictObject({
  email: z.string().transform(normalizeEmail).pipe(z.email().max(254)),
  password: z.string().refine(isValidPasswordLength),
})

export function parseLogin(body) {
  return loginSchema.safeParse(body)
}
