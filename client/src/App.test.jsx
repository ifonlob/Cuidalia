import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App.jsx'

const SUCCESS_MESSAGE = 'La API responde y MongoDB también.'
const DB_DOWN_MESSAGE = 'La API responde, pero MongoDB no está disponible.'
const ERROR_MESSAGE = 'No se ha podido consultar la API.'

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  }
}

function stubFetch(implementation) {
  vi.stubGlobal('fetch', vi.fn(implementation))
}

beforeEach(() => {
  stubFetch(() => Promise.resolve(jsonResponse(200, { status: 'ok', db: 'up' })))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('muestra el nombre del proyecto en la portada', async () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Cuidalia')
    await screen.findByText(SUCCESS_MESSAGE)
  })

  it('muestra el mensaje de espera mientras consulta la API', () => {
    stubFetch(() => new Promise(() => {}))
    render(<App />)

    expect(screen.getByText('Consultando la API…')).toBeTruthy()
  })

  it('muestra el mensaje de éxito cuando la API y MongoDB responden', async () => {
    render(<App />)

    expect(await screen.findByText(SUCCESS_MESSAGE)).toBeTruthy()
  })

  it('muestra el mensaje de MongoDB caído cuando la API responde 503', async () => {
    stubFetch(() => Promise.resolve(jsonResponse(503, { status: 'error', db: 'down' })))
    render(<App />)

    expect(await screen.findByText(DB_DOWN_MESSAGE)).toBeTruthy()
  })

  it('muestra el mensaje de error cuando la API no responde', async () => {
    stubFetch(() => Promise.reject(new TypeError('Failed to fetch')))
    render(<App />)

    expect(await screen.findByText(ERROR_MESSAGE)).toBeTruthy()
  })

  it('muestra el mensaje de error cuando la respuesta no es válida', async () => {
    stubFetch(() => Promise.resolve(jsonResponse(200, { unexpected: true })))
    render(<App />)

    expect(await screen.findByText(ERROR_MESSAGE)).toBeTruthy()
  })
})
