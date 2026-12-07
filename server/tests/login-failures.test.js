import { describe, expect, it } from 'vitest'

import { createLoginFailureLimiter } from '../src/services/loginFailures.js'

function createClock(start = 1_000_000) {
  let current = start
  return {
    now: () => current,
    advance: (ms) => { current += ms },
  }
}

describe('createLoginFailureLimiter', () => {
  it('bloquea al alcanzar el máximo y se recupera al pasar la ventana', () => {
    const clock = createClock()
    const limiter = createLoginFailureLimiter({ maxFailures: 2, windowMs: 60_000, now: clock.now })

    expect(limiter.check('a@cuidalia.example')).toEqual({ allowed: true, retryAfterSeconds: 0 })
    limiter.recordFailure('a@cuidalia.example')
    expect(limiter.check('a@cuidalia.example').allowed).toBe(true)
    limiter.recordFailure('a@cuidalia.example')

    expect(limiter.check('a@cuidalia.example')).toEqual({ allowed: false, retryAfterSeconds: 60 })

    clock.advance(60_001)
    expect(limiter.check('a@cuidalia.example')).toEqual({ allowed: true, retryAfterSeconds: 0 })
  })

  it('mantiene contadores independientes por email', () => {
    const clock = createClock()
    const limiter = createLoginFailureLimiter({ maxFailures: 1, windowMs: 60_000, now: clock.now })

    limiter.recordFailure('a@cuidalia.example')

    expect(limiter.check('a@cuidalia.example').allowed).toBe(false)
    expect(limiter.check('b@cuidalia.example').allowed).toBe(true)
  })

  it('reinicia el contador de un email', () => {
    const clock = createClock()
    const limiter = createLoginFailureLimiter({ maxFailures: 1, windowMs: 60_000, now: clock.now })

    limiter.recordFailure('a@cuidalia.example')
    limiter.reset('a@cuidalia.example')

    expect(limiter.check('a@cuidalia.example')).toEqual({ allowed: true, retryAfterSeconds: 0 })
  })

  it('calcula Retry-After en segundos hacia arriba', () => {
    const clock = createClock()
    const limiter = createLoginFailureLimiter({ maxFailures: 1, windowMs: 1_500, now: clock.now })

    limiter.recordFailure('a@cuidalia.example')
    clock.advance(1_000)

    expect(limiter.check('a@cuidalia.example')).toEqual({ allowed: false, retryAfterSeconds: 1 })
  })

  it.each([
    [{ maxFailures: 0 }, /maxFailures/],
    [{ maxFailures: 1.5 }, /maxFailures/],
    [{ windowMs: 0 }, /windowMs/],
  ])('rechaza configuración inválida %p', (options, message) => {
    expect(() => createLoginFailureLimiter(options)).toThrow(message)
  })
})
