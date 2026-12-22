import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import VisitConversation from './VisitConversation.jsx'

afterEach(cleanup)

const messages = [
  { id: 'm2', author: 'Cuidador de prueba', date: '2027-01-15T10:00:00Z', text: 'Visita confirmada.' },
  { id: 'm1', author: 'Coordinación de prueba', date: '2027-01-15T09:00:00Z', text: 'Revisa la agenda.' },
]

it('presenta autor, fecha de Madrid y texto en el orden recibido', () => {
  render(<VisitConversation status="ready" messages={messages} onRefresh={vi.fn()} />)

  const [first, second] = within(screen.getByRole('list', { name: 'Mensajes' })).getAllByRole('listitem')
  expect(first.textContent).toContain(messages[0].author)
  expect(first.textContent).toContain(messages[0].text)
  expect(within(first).getByText(/11:00/).getAttribute('datetime')).toBe(messages[0].date)
  expect(second.textContent).toContain(messages[1].text)
})

it('muestra etiquetas como texto aunque el mensaje incluya HTML', () => {
  const text = '<strong>Mensaje literal</strong>'
  render(<VisitConversation status="ready" messages={[{ ...messages[0], text }]} onRefresh={vi.fn()} />)

  const item = screen.getByRole('listitem')
  expect(within(item).getByText(text)).toBeTruthy()
  expect(item.querySelector('strong')).toBeNull()
})

it('anuncia un historial vacío después de cargar', () => {
  render(<VisitConversation status="ready" messages={[]} onRefresh={vi.fn()} />)

  expect(screen.getByRole('status').textContent).toBe('Todavía no hay mensajes.')
  expect(screen.queryByRole('list')).toBeNull()
})

it('solicita una actualización solo cuando se activa el botón y presenta la nueva respuesta', () => {
  const onRefresh = vi.fn()
  const { rerender } = render(<VisitConversation status="ready" messages={[]} onRefresh={onRefresh} />)

  expect(onRefresh).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Actualizar conversación' }))
  expect(onRefresh).toHaveBeenCalledTimes(1)

  rerender(<VisitConversation status="ready" messages={messages} onRefresh={onRefresh} />)
  expect(screen.getByText(messages[0].text)).toBeTruthy()
  expect(onRefresh).toHaveBeenCalledTimes(1)
})

it('anuncia la carga y bloquea otra actualización sin desplazar el foco', () => {
  const onRefresh = vi.fn()
  const { rerender } = render(<VisitConversation status="ready" messages={[]} onRefresh={onRefresh} />)
  const button = screen.getByRole('button', { name: 'Actualizar conversación' })
  button.focus()

  rerender(<VisitConversation status="loading" messages={messages} onRefresh={onRefresh} />)
  expect(screen.getByRole('status').textContent).toBe('Cargando mensajes…')
  expect(screen.queryByRole('list')).toBeNull()
  expect(document.activeElement).toBe(button)
  expect(button.getAttribute('aria-disabled')).toBe('true')
  fireEvent.click(button)
  expect(onRefresh).not.toHaveBeenCalled()
})

it('anuncia un fallo, no muestra mensajes previos y permite reintentar', () => {
  const onRefresh = vi.fn()
  render(<VisitConversation status="error" messages={messages} onRefresh={onRefresh} />)

  expect(screen.getByRole('alert').textContent).toContain('No se pudo cargar la conversación')
  expect(screen.queryByText(messages[0].text)).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(onRefresh).toHaveBeenCalledTimes(1)
})
