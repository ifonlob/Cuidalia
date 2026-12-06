import { expect, it } from 'vitest'

import { parseLogout } from '../src/validation/logout.js'

const sessionId = '507f1f77bcf86cd799439012'

it('acepta solo el identificador de sesión como string ObjectId', () => {
  expect(parseLogout({ sessionId })).toMatchObject({ success: true, data: { sessionId } })
})

it.each([null, [], {}, { sessionId: 123 }, { sessionId: 'z'.repeat(24) },
  { sessionId: sessionId.slice(1) }, { sessionId: ` ${sessionId}` },
  { sessionId, role: 'coordinador' }, { sessionId: { $ne: null } },
])('rechaza estructuras y valores fuera del contrato', (body) => {
  expect(parseLogout(body).success).toBe(false)
})
