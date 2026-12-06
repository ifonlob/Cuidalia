import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { expect, it } from 'vitest'

it.each([
  ['ausente', {}],
  ['mal formado', { JWT_SECRET: `${randomBytes(32).toString('base64')}!` }],
  ['demasiado corto', { JWT_SECRET: randomBytes(31).toString('base64') }],
])('rechaza JWT_SECRET %s antes de configurar MongoDB', (_case, env) => {
  const result = spawnSync(process.execPath, ['src/server.js'], {
    cwd: new URL('../', import.meta.url),
    env,
    encoding: 'utf8',
    timeout: 5000,
  })

  expect(result.error).toBeUndefined()
  expect(result.status).toBe(1)
  expect(result.stderr).toMatch(/^JWT_SECRET debe contener al menos 32 bytes en Base64 estándar\.\s*$/)
  expect(result.stdout).toBe('')
})
