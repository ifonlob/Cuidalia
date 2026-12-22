import { z } from 'zod'

function boundedText(maxLength) {
  return z.string().trim().min(1).refine((value) => [...value].length <= maxLength)
}

const requestText = boundedText(2000)
const expectedVersion = z.int().nonnegative()

export const createFamilyRequestSchema = z.strictObject({
  subject: boundedText(120),
  text: requestText,
})

export const updateFamilyRequestSchema = z.discriminatedUnion('status', [
  z.strictObject({
    status: z.literal('in_review'),
    expectedVersion,
  }),
  z.strictObject({
    status: z.literal('resolved'),
    expectedVersion,
    response: requestText,
  }),
])
