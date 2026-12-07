import { expect, it } from 'vitest'

import { parseLogin } from '../src/validation/login.js'

const email = 'cuidador@cuidalia.example'

it('normaliza el email sin modificar la contraseña', () => {
  const password = '  Clavé de prueba  '
  expect(parseLogin({ email: ` ${email.toUpperCase()} `, password }).data).toEqual({ email, password })
})

it.each(['a'.repeat(72), 'é'.repeat(36)])('acepta contraseñas de exactamente 72 bytes', (password) => {
  expect(parseLogin({ email, password }).success).toBe(true)
})

it.each([
  null, [], {}, { email, password: '' }, { email, password: 123 },
  { email: {}, password: 'prueba' }, { email: 'no-es-email', password: 'prueba' },
  { email, password: 'prueba', role: 'coordinador' },
  { email, password: 'a'.repeat(73) }, { email, password: `${'é'.repeat(36)}a` },
])('rechaza una entrada fuera del contrato', (body) => {
  expect(parseLogin(body).success).toBe(false)
})
