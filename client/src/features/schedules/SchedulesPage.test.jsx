import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import SchedulesPage from './SchedulesPage.jsx'

afterEach(cleanup)

describe('SchedulesPage', () => {
  it('muestra la cabecera y el rango correspondiente a los siete días de la tabla', () => {
    render(<SchedulesPage />)

    expect(screen.getByRole('heading', { level: 1, name: 'Cuadrantes' })).toBeTruthy()
    expect(screen.getByText('Consulta los turnos programados de la semana.')).toBeTruthy()
    expect(screen.getByText('Consulta los turnos programados de la semana.').className).toContain('text-pretty')

    const selector = screen.getByRole('group', { name: 'Semana' })
    expect(within(selector).getByText('7–13 de diciembre de 2026')).toBeTruthy()

    const table = screen.getByRole('table', { name: 'Cuadrante semanal' })
    expect(within(table).getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Cuidador', 'lunes 7', 'martes 8', 'miércoles 9', 'jueves 10',
      'viernes 11', 'sábado 12', 'domingo 13',
    ])
  })

  it('explica por qué los botones para cambiar de semana están deshabilitados', () => {
    render(<SchedulesPage />)

    const notice = screen.getByText('La navegación semanal aún no está disponible.')
    for (const name of ['Semana anterior', 'Semana siguiente']) {
      const button = screen.getByRole('button', { name })
      expect(button.disabled).toBe(true)
      expect(button.getAttribute('aria-describedby')).toBe(notice.id)
      expect(button.className).toContain('disabled:opacity-50')
    }
  })

  it('muestra los turnos de ejemplo y conserva las celdas vacías', () => {
    render(<SchedulesPage />)

    const row = screen.getByRole('row', { name: /Ana Ejemplo/ })
    const [monday, tuesday] = within(row).getAllByRole('cell')
    expect(within(monday).getAllByRole('listitem').map((shift) => shift.textContent)).toEqual([
      'María Ejemplo08:00 – 10:00Programado',
      'Luis Ejemplo12:00 – 13:00Programado',
    ])
    expect(within(tuesday).getByText('Sin turnos')).toBeTruthy()
  })
})
