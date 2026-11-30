import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import App from './App.jsx'

afterEach(cleanup)

describe('App', () => {
  it('muestra el nombre del proyecto en la portada', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Cuidalia')
  })
})
