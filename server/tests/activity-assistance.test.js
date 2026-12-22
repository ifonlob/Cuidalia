import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { activityAssistanceSchema } from '../src/validation/activityAssistance.js'

describe('activityAssistanceSchema', () => {
  it.each(['autonomous', 'partial', 'total'])('preserves the valid degree %s', (degree) => {
    expect(activityAssistanceSchema.safeParse(degree)).toEqual({ success: true, data: degree })
  })

  it('distinguishes omission from an explicit withdrawal and from autonomous activity', () => {
    const changeSchema = z.strictObject({ assistance: activityAssistanceSchema })

    const omitted = changeSchema.parse({})
    const withdrawn = changeSchema.parse({ assistance: null })
    const autonomous = changeSchema.parse({ assistance: 'autonomous' })

    expect(Object.hasOwn(omitted, 'assistance')).toBe(false)
    expect(Object.hasOwn(withdrawn, 'assistance')).toBe(true)
    expect(withdrawn.assistance).toBeNull()
    expect(autonomous.assistance).toBe('autonomous')
  })

  it.each([
    ['an empty string', ''],
    ['an unknown degree', 'unknown'],
    ['a display label', 'sin registrar'],
    ['a degree with different case', 'AUTONOMOUS'],
    ['leading whitespace', ' partial'],
    ['trailing whitespace', 'total '],
    ['a trailing line break', 'total\n'],
    ['a number', 0],
    ['a boolean', false],
    ['an array', ['autonomous']],
    ['an object', { assistance: 'total' }],
  ])('rejects %s without coercion', (_description, value) => {
    expect(activityAssistanceSchema.safeParse(value).success).toBe(false)
  })

  it('does not alter the provided input', () => {
    const changeSchema = z.strictObject({ assistance: activityAssistanceSchema })
    const original = Object.freeze({ assistance: 'partial' })

    const parsed = changeSchema.parse(original)
    parsed.assistance = null

    expect(activityAssistanceSchema.safeParse(original).success).toBe(false)
    expect(original.assistance).toBe('partial')
  })
})
