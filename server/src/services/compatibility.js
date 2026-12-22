import { z } from 'zod'

const preferenceWeight = 50
const continuityWeight = 50

const preferencesSchema = z.strictObject({
  matched: z.int().nonnegative(),
  total: z.int().positive(),
}).refine(({ matched, total }) => matched <= total)

const candidatesSchema = z.array(z.strictObject({
  id: z.string().regex(/^[0-9a-f]{24}$/),
  preferences: preferencesSchema.nullable(),
  continuity: z.boolean().nullable(),
}))

function missingFactor(key, weight, explanation) {
  return { key, weight, status: 'missing', value: null, points: null, explanation }
}

function scorePreferences(preferences) {
  if (preferences === null) {
    return missingFactor(
      'preferences', preferenceWeight, 'No hay información suficiente para comparar preferencias.',
    )
  }

  const { matched, total } = preferences
  const divisor = 2n * BigInt(total)
  // Round the exact fraction to hundredths before converting to display points.
  const scaledPoints = BigInt(matched) * BigInt(preferenceWeight * 100)
  const hundredths = (2n * scaledPoints + BigInt(total)) / divisor

  return {
    key: 'preferences',
    weight: preferenceWeight,
    status: 'known',
    value: matched / total,
    points: Number(hundredths) / 100,
    explanation: `Coincide con ${matched} de ${total} preferencias registradas.`,
  }
}

function scoreContinuity(continuity) {
  if (continuity === null) {
    return missingFactor(
      'continuity', continuityWeight, 'No hay información suficiente sobre atenciones anteriores.',
    )
  }

  return {
    key: 'continuity',
    weight: continuityWeight,
    status: 'known',
    value: Number(continuity),
    points: continuity ? continuityWeight : 0,
    explanation: continuity
      ? 'Ha atendido anteriormente a esta persona.'
      : 'El historial comprobado no contiene atenciones anteriores a esta persona.',
  }
}

function compareRank(left, right) {
  const byScore = (right.score ?? -1) - (left.score ?? -1)
  if (byScore !== 0) return byScore
  if (left.id === right.id) return 0
  return left.id < right.id ? -1 : 1
}

// The caller supplies only candidates already authorized and eligible for the visit.
export function rankEligibleCandidates(input) {
  const parsed = candidatesSchema.safeParse(input)
  if (!parsed.success) {
    throw new TypeError('Invalid eligible candidates or compatibility evidence.')
  }

  const ids = new Set(parsed.data.map(({ id }) => id))
  if (ids.size !== parsed.data.length) {
    throw new TypeError('Eligible candidate IDs must be unique.')
  }

  return parsed.data.map(({ id, preferences, continuity }) => {
    const preferenceFactor = scorePreferences(preferences)
    const continuityFactor = scoreContinuity(continuity)
    const score = preferenceFactor.points === null || continuityFactor.points === null
      ? null
      : Number((preferenceFactor.points + continuityFactor.points).toFixed(2))

    return { id, score, factors: [preferenceFactor, continuityFactor] }
  }).sort(compareRank)
}
