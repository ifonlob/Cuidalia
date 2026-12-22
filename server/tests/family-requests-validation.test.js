import { describe, expect, it } from 'vitest'

import { createFamilyRequestSchema, updateFamilyRequestSchema } from '../src/validation/familyRequests.js'

const request = { subject: 'Cambio de horario', text: '¿Se puede revisar el horario?' }
const review = { status: 'in_review', expectedVersion: 0 }
const resolution = { status: 'resolved', expectedVersion: 1, response: 'Horario revisado.' }

describe('createFamilyRequestSchema', () => {
  it('recorta extremos y conserva espacios internos, saltos y texto literal sin mutar el cuerpo', () => {
    const body = Object.freeze({ subject: '  Cambio  de horario  ', text: '  <b>Revisar</b>\n  por favor.  ' })

    expect(createFamilyRequestSchema.parse(body)).toEqual({
      subject: 'Cambio  de horario',
      text: '<b>Revisar</b>\n  por favor.',
    })
    expect(body.subject).toBe('  Cambio  de horario  ')
    expect(body.text).toBe('  <b>Revisar</b>\n  por favor.  ')
  })

  it.each([
    ['subject', 120],
    ['text', 2000],
  ])('acepta los límites de %s por puntos de código Unicode', (field, max) => {
    for (const length of [1, max]) {
      const value = '🙂'.repeat(length)
      expect(createFamilyRequestSchema.parse({ ...request, [field]: ` ${value} ` })[field]).toBe(value)
    }

    expect(createFamilyRequestSchema.safeParse({ ...request, [field]: '🙂'.repeat(max + 1) }).success).toBe(false)
  })

  it.each(['subject', 'text'])('rechaza %s vacío tras recortar y sin coerción de tipos', (field) => {
    for (const value of [' \n\t ', undefined, null, 2, ['texto'], { text: 'texto' }]) {
      expect(createFamilyRequestSchema.safeParse({ ...request, [field]: value }).success).toBe(false)
    }
  })

  it.each(['authorId', 'householdId', 'companyId', 'status', 'version', 'createdAt', 'response'])(
    'rechaza %s enviado por el cliente',
    (field) => {
      expect(createFamilyRequestSchema.safeParse({ ...request, [field]: 'cliente' }).success).toBe(false)
    },
  )
})

describe('updateFamilyRequestSchema', () => {
  it('acepta un destino de revisión con la versión esperada y sin respuesta', () => {
    expect(updateFamilyRequestSchema.parse(review)).toEqual(review)
  })

  it('acepta al resolver una respuesta literal de 1 a 2000 puntos de código', () => {
    for (const response of ['x', '🙂'.repeat(2000), '<b>Respuesta</b>\n  confirmada.']) {
      expect(updateFamilyRequestSchema.parse({ ...resolution, response: ` ${response} ` }))
        .toEqual({ ...resolution, response })
    }
  })

  it.each([undefined, null, ' \t ', 2, ['texto'], '🙂'.repeat(2001)])('rechaza una respuesta de resolución inválida', (response) => {
    expect(updateFamilyRequestSchema.safeParse({ ...resolution, response }).success).toBe(false)
  })

  it('rechaza una respuesta de seguimiento fuera del flujo de resolución', () => {
    expect(updateFamilyRequestSchema.safeParse({ ...review, response: 'Seguimiento' }).success).toBe(false)
  })

  it.each([undefined, null, '0', -1, 0.1, Number.MAX_SAFE_INTEGER + 1])('rechaza una versión inválida: %s', (expectedVersion) => {
    expect(updateFamilyRequestSchema.safeParse({ ...review, expectedVersion }).success).toBe(false)
  })

  it.each(['open', 'RESOLVED', 'unknown'])('rechaza el destino %s', (status) => {
    expect(updateFamilyRequestSchema.safeParse({ ...review, status }).success).toBe(false)
  })

  it.each(['authorId', 'householdId', 'companyId', 'version', 'resolvedBy', 'resolvedAt', 'updatedAt'])(
    'rechaza %s enviado por el cliente',
    (field) => {
      expect(updateFamilyRequestSchema.safeParse({ ...resolution, [field]: 'cliente' }).success).toBe(false)
    },
  )
})
