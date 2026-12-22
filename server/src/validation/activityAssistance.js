import { z } from 'zod'

export const activityAssistanceSchema = z.enum(['autonomous', 'partial', 'total']).nullish()
