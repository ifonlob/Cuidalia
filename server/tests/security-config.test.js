import { describe, expect, it } from 'vitest'

import { loadSecurityConfig, parsePublicOrigin, parseTrustProxy } from '../src/config/security.js'

describe('parsePublicOrigin', () => {
  it.each([
    ['http://localhost:5173', 'http://localhost:5173'],
    ['http://localhost:5173/', 'http://localhost:5173'],
    ['https://cuidalia.example', 'https://cuidalia.example'],
    ['https://Cuidalia.Example', 'https://cuidalia.example'],
    ['https://cuidalia.example:443', 'https://cuidalia.example'],
  ])('normaliza %p', (raw, expected) => {
    expect(parsePublicOrigin(raw)).toBe(expected)
  })

  it.each([
    undefined,
    null,
    '',
    '   ',
    'null',
    'ftp://cuidalia.example',
    'https://cuidalia.example/path',
    'https://cuidalia.example?x=1',
    'https://cuidalia.example#fragmento',
    'https://user:pass@cuidalia.example',
    'cuidalia.example',
    'https://cuidalia.example:99999',
  ])('rechaza %p', (raw) => {
    expect(() => parsePublicOrigin(raw)).toThrow()
  })
})

describe('parseTrustProxy', () => {
  it.each([
    [undefined, false],
    ['', false],
    ['false', false],
    ['0', false],
    ['1', 1],
    ['2', 2],
  ])('interpreta %p como %p', (raw, expected) => {
    expect(parseTrustProxy(raw)).toBe(expected)
  })

  it.each(['true', '-1', '1.5', 'proxy', 'siempre'])('rechaza %p', (raw) => {
    expect(() => parseTrustProxy(raw)).toThrow()
  })
})

describe('loadSecurityConfig', () => {
  it('usa el origen local por defecto fuera de producción', () => {
    const config = loadSecurityConfig({})

    expect(config).toEqual({ publicOrigin: 'http://localhost:5173', trustProxy: false })
  })

  it('exige PUBLIC_ORIGIN en producción', () => {
    expect(() => loadSecurityConfig({ NODE_ENV: 'production' })).toThrow(/PUBLIC_ORIGIN/)
  })

  it('carga los valores válidos', () => {
    const config = loadSecurityConfig({
      NODE_ENV: 'production',
      PUBLIC_ORIGIN: 'https://app.cuidalia.example',
      TRUST_PROXY: '1',
    })

    expect(config).toEqual({ publicOrigin: 'https://app.cuidalia.example', trustProxy: 1 })
  })
})
