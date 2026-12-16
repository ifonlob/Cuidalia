import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import WeeklyScheduleTable from './WeeklyScheduleTable.jsx'

const days = [
  '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10',
  '2026-12-11', '2026-12-12', '2026-12-13',
]

afterEach(cleanup)

describe('WeeklyScheduleTable', () => {
  it('presenta los siete días de la semana en orden con sus fechas', () => {
    render(<WeeklyScheduleTable days={days} rows={[]} />)

    const table = screen.getByRole('table', { name: 'Cuadrante semanal' })
    expect(within(table).getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Cuidador', 'lunes 7', 'martes 8', 'miércoles 9', 'jueves 10',
      'viernes 11', 'sábado 12', 'domingo 13',
    ])
  })

  it('muestra dos turnos del mismo cuidador en la misma celda con hora de Madrid y estado', () => {
    const rows = [{
      id: 'caregiver-1',
      caregiverName: 'Ana Ejemplo',
      shiftsByDay: {
        '2026-12-07': [
          { id: 'shift-1', personName: 'María Ejemplo', startAt: '2026-12-07T07:00:00Z', endAt: '2026-12-07T09:00:00Z', statusLabel: 'Programado' },
          { id: 'shift-2', personName: 'Luis Ejemplo', startAt: '2026-12-07T11:00:00Z', endAt: '2026-12-07T12:00:00Z', statusLabel: 'Programado' },
        ],
      },
    }]
    render(<WeeklyScheduleTable days={days} rows={rows} />)

    const row = screen.getByRole('row', { name: /Ana Ejemplo/ })
    expect(within(row).getByRole('rowheader', { name: 'Ana Ejemplo' })).toBeTruthy()
    const [monday] = within(row).getAllByRole('cell')
    expect(within(monday).getAllByRole('listitem').map((shift) => shift.textContent)).toEqual([
      'María Ejemplo08:00 – 10:00Programado',
      'Luis Ejemplo12:00 – 13:00Programado',
    ])
  })

  it('identifica una sola vez que las tarjetas muestran a la persona atendida', () => {
    render(<WeeklyScheduleTable days={days} rows={[]} />)

    expect(screen.getByText('Las tarjetas muestran a la persona atendida de cada turno.')).toBeTruthy()
  })

  it('mantiene fija la columna del cuidador y refuerza el borde de la región', () => {
    const rows = [{ id: 'caregiver-1', caregiverName: 'Ana Ejemplo', shiftsByDay: {} }]
    render(<WeeklyScheduleTable days={days} rows={rows} />)

    const [corner] = screen.getAllByRole('columnheader')
    expect(corner.className).toContain('sticky')
    expect(corner.className).toContain('left-0')

    const rowHeader = screen.getByRole('rowheader', { name: 'Ana Ejemplo' })
    expect(rowHeader.className).toContain('sticky')
    expect(rowHeader.className).toContain('left-0')

    const region = screen.getByRole('region', { name: 'Turnos por cuidador y día' })
    expect(region.className).toContain('border-teal-600')
  })

  it('identifica como «Sin turnos» los días sin visitas de una cuidadora', () => {
    const rows = [{ id: 'caregiver-2', caregiverName: 'Eva Ejemplo', shiftsByDay: {} }]
    render(<WeeklyScheduleTable days={days} rows={rows} />)

    const row = screen.getByRole('row', { name: /Eva Ejemplo/ })
    expect(within(row).getAllByRole('cell', { name: 'Sin turnos' })).toHaveLength(7)
  })
})
