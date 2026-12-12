import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import SchedulesPage from './SchedulesPage.jsx'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-09T10:00:00.000Z'))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function columnHeaders() {
  const table = screen.getByRole('table', { name: 'Cuadrante semanal' })
  return within(table).getAllByRole('columnheader').map((header) => header.textContent)
}

describe('SchedulesPage', () => {
  it('muestra la cabecera y el rango correspondiente a los siete días de la tabla', () => {
    render(<SchedulesPage />)

    expect(screen.getByRole('heading', { level: 1, name: 'Cuadrantes' })).toBeTruthy()
    expect(screen.getByText('Consulta los turnos programados de la semana.')).toBeTruthy()
    expect(screen.getByText('Consulta los turnos programados de la semana.').className).toContain('text-pretty')

    const selector = screen.getByRole('group', { name: 'Semana' })
    expect(within(selector).getByText('7–13 de diciembre de 2026')).toBeTruthy()

    expect(columnHeaders()).toEqual([
      'Cuidador', 'lunes 7', 'martes 8', 'miércoles 9', 'jueves 10',
      'viernes 11', 'sábado 12', 'domingo 13',
    ])
  })

  it('navega entre semanas actualizando el rango y las cabeceras de la tabla', () => {
    render(<SchedulesPage />)

    const previous = screen.getByRole('button', { name: 'Semana anterior' })
    const next = screen.getByRole('button', { name: 'Semana siguiente' })
    expect(previous.disabled).toBe(false)
    expect(next.disabled).toBe(false)
    expect(screen.queryByText('La navegación semanal aún no está disponible.')).toBeNull()

    fireEvent.click(next)
    expect(screen.getByText('14–20 de diciembre de 2026')).toBeTruthy()
    expect(columnHeaders()).toEqual([
      'Cuidador', 'lunes 14', 'martes 15', 'miércoles 16', 'jueves 17',
      'viernes 18', 'sábado 19', 'domingo 20',
    ])

    fireEvent.click(next)
    expect(screen.getByText('21–27 de diciembre de 2026')).toBeTruthy()

    fireEvent.click(previous)
    fireEvent.click(previous)
    expect(screen.getByText('7–13 de diciembre de 2026')).toBeTruthy()
    expect(columnHeaders()).toEqual([
      'Cuidador', 'lunes 7', 'martes 8', 'miércoles 9', 'jueves 10',
      'viernes 11', 'sábado 12', 'domingo 13',
    ])
  })

  it('restablece la semana actual y deshabilita el restablecimiento cuando ya está activa', () => {
    render(<SchedulesPage />)

    const reset = screen.getByRole('button', { name: 'Esta semana' })
    expect(reset.disabled).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    expect(reset.disabled).toBe(false)

    fireEvent.click(reset)
    expect(screen.getByText('7–13 de diciembre de 2026')).toBeTruthy()
    expect(reset.disabled).toBe(true)
  })

  it('muestra los segmentos de los turnos que cruzan la medianoche o el inicio de la semana', () => {
    render(<SchedulesPage />)

    const evaRow = screen.getByRole('row', { name: /Eva Ejemplo/ })
    const [evaMonday] = within(evaRow).getAllByRole('cell')
    expect(within(evaMonday).getByText(/Clara Ejemplo/)).toBeTruthy()
    expect(evaMonday.textContent).toContain('00:00 – 01:00')

    const anaRow = screen.getByRole('row', { name: /Ana Ejemplo/ })
    const anaCells = within(anaRow).getAllByRole('cell')
    expect(anaCells[4].textContent).toContain('23:00 – 00:00')
    expect(anaCells[5].textContent).toContain('00:00 – 01:00')
  })

  it('filtra los turnos según la semana seleccionada', () => {
    render(<SchedulesPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Semana anterior' }))
    const evaRow = screen.getByRole('row', { name: /Eva Ejemplo/ })
    const evaCells = within(evaRow).getAllByRole('cell')
    expect(screen.getByText('30 de noviembre – 6 de diciembre de 2026')).toBeTruthy()
    expect(evaCells[6].textContent).toContain('23:00 – 00:00')

    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    const anaRow = screen.getByRole('row', { name: /Ana Ejemplo/ })
    const [anaMonday] = within(anaRow).getAllByRole('cell')
    expect(screen.getByText('14–20 de diciembre de 2026')).toBeTruthy()
    expect(anaMonday.textContent).toContain('08:00 – 10:00')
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
