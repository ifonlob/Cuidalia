import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import ActivityAssistanceField from './ActivityAssistanceField.jsx'

afterEach(cleanup)

const fieldName = 'Grado de ayuda'

function getField() {
  return screen.getByRole('combobox', { name: fieldName })
}

describe('ActivityAssistanceField', () => {
  it.each([
    ['autonomous', 'Autónoma'],
    ['partial', 'Ayuda parcial'],
    ['total', 'Ayuda total'],
  ])('emite el grado %s al seleccionar %s', (degree, label) => {
    const onChange = vi.fn()
    render(<ActivityAssistanceField mode="edit" eligible onChange={onChange} />)

    expect(within(getField()).getByRole('option', { name: label }).value).toBe(degree)
    fireEvent.change(getField(), { target: { value: degree } })

    expect(onChange).toHaveBeenCalledExactlyOnceWith(degree)
  })

  it.each([undefined, null])('muestra la ausencia (%s) como Sin registrar', (value) => {
    const onChange = vi.fn()
    render(<ActivityAssistanceField mode="edit" eligible value={value} onChange={onChange} />)

    expect(getField().selectedOptions[0].textContent).toBe('Sin registrar')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('emite null al retirar expresamente un grado', () => {
    const onChange = vi.fn()
    render(<ActivityAssistanceField mode="edit" eligible value="partial" onChange={onChange} />)

    fireEvent.change(getField(), { target: { value: '' } })

    expect(onChange).toHaveBeenCalledExactlyOnceWith(null)
  })

  it('muestra el grado confirmado en modo de lectura sin ofrecer edición', () => {
    render(<ActivityAssistanceField mode="read" eligible value="total" />)

    expect(screen.getByText('Ayuda total')).toBeTruthy()
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  it('no muestra el grado sin un modo interno reconocido', () => {
    const { rerender } = render(<ActivityAssistanceField eligible value="total" />)

    expect(screen.queryByText(fieldName)).toBeNull()
    rerender(<ActivityAssistanceField mode="familiar" eligible value="total" />)
    expect(screen.queryByText('Ayuda total')).toBeNull()
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  it('bloquea el selector de una actividad pendiente y no presenta un grado residual', () => {
    const onChange = vi.fn()
    render(<ActivityAssistanceField mode="edit" value="partial" onChange={onChange} />)

    const field = getField()
    expect(field.disabled).toBe(true)
    expect(field.selectedOptions[0].textContent).toBe('Sin registrar')
    expect(document.getElementById(field.getAttribute('aria-describedby')).textContent)
      .toContain('actividad como realizada')
    fireEvent.change(field, { target: { value: 'total' } })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('muestra Sin registrar en la revisión de una actividad no elegible', () => {
    render(<ActivityAssistanceField mode="read" value="partial" />)

    expect(screen.getByText('Sin registrar')).toBeTruthy()
    expect(screen.queryByText('Ayuda parcial')).toBeNull()
  })
})

// Doble de checklist: mantiene separado el borrador del último valor confirmado.
function ChecklistDouble({ initialDegree, save }) {
  const [confirmed, setConfirmed] = useState(initialDegree)
  const [draft, setDraft] = useState(initialDegree)
  const [status, setStatus] = useState('idle')

  async function submit(event) {
    event.preventDefault()
    setStatus('saving')
    try {
      const saved = await save(draft === confirmed ? {} : { degree: draft })
      setConfirmed(saved)
      setDraft(saved)
      setStatus('saved')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <>
      <form onSubmit={submit}>
        <ActivityAssistanceField
          mode="edit"
          eligible
          value={draft}
          isSaving={status === 'saving'}
          saveFailed={status === 'failed'}
          onChange={setDraft}
        />
        <button type="submit" disabled={status === 'saving'}>Guardar actividad</button>
        {status === 'saved' && <p role="status">Actividad guardada</p>}
      </form>
      <section aria-label="Revisión interna">
        <ActivityAssistanceField mode="read" eligible value={confirmed} />
      </section>
    </>
  )
}

function createChecklistStore(initialDegree) {
  let confirmed = initialDegree

  return {
    read: () => confirmed,
    save: vi.fn(async (change) => {
      if (Object.hasOwn(change, 'degree')) {
        confirmed = change.degree
      }
      return confirmed
    }),
  }
}

describe('ActivityAssistanceField con un doble de checklist', () => {
  it('omite un grado sin cambios y conserva el valor al volver a leer', async () => {
    const store = createChecklistStore('partial')
    render(<ChecklistDouble initialDegree={store.read()} save={store.save} />)

    expect(getField().value).toBe('partial')
    fireEvent.click(screen.getByRole('button', { name: 'Guardar actividad' }))

    expect(await screen.findByText('Actividad guardada')).toBeTruthy()
    expect(store.save).toHaveBeenCalledExactlyOnceWith({})
    expect(store.read()).toBe('partial')
  })

  it('relee la retirada confirmada en una vista interna nueva', async () => {
    const store = createChecklistStore('partial')
    const { unmount } = render(<ChecklistDouble initialDegree={store.read()} save={store.save} />)

    fireEvent.change(getField(), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar actividad' }))
    await screen.findByText('Actividad guardada')
    expect(store.save).toHaveBeenCalledExactlyOnceWith({ degree: null })
    unmount()

    render(<ActivityAssistanceField mode="read" eligible value={store.read()} />)
    expect(screen.getByText('Sin registrar')).toBeTruthy()
  })

  it('mantiene la revisión confirmada cuando falla el guardado y permite reintentar', async () => {
    const store = createChecklistStore('partial')
    store.save.mockRejectedValueOnce(new Error('Error del doble'))
    render(<ChecklistDouble initialDegree={store.read()} save={store.save} />)
    const review = within(screen.getByRole('region', { name: 'Revisión interna' }))
    const saveButton = screen.getByRole('button', { name: 'Guardar actividad' })

    fireEvent.change(getField(), { target: { value: 'total' } })
    fireEvent.click(saveButton)
    expect(getField().disabled).toBe(true)
    expect(screen.getByRole('status').textContent).toBe('Guardando…')

    expect((await screen.findByRole('alert')).textContent).toContain('No se ha podido guardar')
    expect(screen.queryByText('Actividad guardada')).toBeNull()
    expect(getField().disabled).toBe(false)
    expect(getField().value).toBe('total')
    expect(review.getByText('Ayuda parcial')).toBeTruthy()
    expect(store.read()).toBe('partial')

    fireEvent.click(saveButton)
    await screen.findByText('Actividad guardada')
    expect(review.getByText('Ayuda total')).toBeTruthy()
  })
})
