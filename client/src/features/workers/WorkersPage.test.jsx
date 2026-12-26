import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import WorkersPage from './WorkersPage.jsx'

afterEach(() => cleanup())

function workerDto(overrides = {}) {
  return {
    _id: 'worker-1',
    name: 'Ana Ejemplo',
    email: 'ana@cuidalia.example',
    role: 'cuidador',
    companyId: 'company-1',
    isActive: true,
    accountState: 'active',
    invitation: { status: 'none', expiresAt: null },
    assignable: true,
    ...overrides,
  }
}

function httpError(status, error) {
  const e = new Error(`Request failed with status code ${status}`)
  e.response = { status, data: { error } }
  return e
}

function doubleApi(overrides = {}) {
  const active = workerDto()
  return {
    getWorkers: vi.fn().mockResolvedValue({ workers: [active], total: 1 }),
    getWorker: vi.fn().mockResolvedValue(active),
    createWorker: vi.fn().mockResolvedValue(workerDto({ _id: 'worker-2', accountState: 'pending', assignable: false })),
    updateWorker: vi.fn().mockResolvedValue(workerDto({ name: 'Ana Nueva' })),
    deactivateWorker: vi.fn().mockResolvedValue(workerDto({ accountState: 'deactivated', assignable: false, isActive: false })),
    issueInvitation: vi.fn().mockResolvedValue({
      activationUrl: 'https://cuidalia.example/activar#u=worker-1&t=secreto',
      expiresAt: '2027-01-15T10:00:00.000Z',
    }),
    ...overrides,
  }
}

describe('WorkersPage (#223, incremento independiente sin montar en rutas)', () => {
  it('carga el listado y muestra estado y asignabilidad derivados del servidor', async () => {
    const api = doubleApi()
    render(<WorkersPage workersApi={api} />)

    expect(await screen.findByText('Ana Ejemplo')).toBeTruthy()
    expect(screen.getByText('ana@cuidalia.example')).toBeTruthy()
    expect(screen.getByText('Activa')).toBeTruthy()
    expect(api.getWorkers.mock.calls[0][0]).toMatchObject({ limit: 50, offset: 0 })
  })

  it('busca con el texto recortado, reinicia la página y muestra el vacío', async () => {
    const api = doubleApi({
      getWorkers: vi.fn().mockResolvedValue({ workers: [], total: 0 }),
    })
    render(<WorkersPage workersApi={api} />)
    await screen.findByText('No se han encontrado trabajadores.')

    fireEvent.change(screen.getByLabelText('Buscar por nombre o correo'), {
      target: { value: '  ana  ' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findAllByText('No se han encontrado trabajadores.')).toBeTruthy()
    expect(api.getWorkers.mock.calls.at(-1)[0]).toMatchObject({ q: 'ana', offset: 0 })
  })

  it('pide la siguiente página y vuelve con Anterior', async () => {
    const api = doubleApi({
      getWorkers: vi.fn().mockResolvedValue({ workers: [workerDto()], total: 51 }),
    })
    render(<WorkersPage workersApi={api} />)
    await screen.findByText('Ana Ejemplo')

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(await screen.findByText('Ana Ejemplo')).toBeTruthy()
    expect(api.getWorkers.mock.calls.at(-1)[0]).toMatchObject({ offset: 50 })

    fireEvent.click(screen.getByRole('button', { name: 'Anterior' }))
    expect(api.getWorkers.mock.calls.at(-1)[0]).toMatchObject({ offset: 0 })
  })

  it('crea un trabajador y avisa del duplicado sin crear el segundo', async () => {
    const api = doubleApi({
      createWorker: vi.fn()
        .mockResolvedValueOnce(workerDto({ _id: 'worker-2', accountState: 'pending', assignable: false }))
        .mockRejectedValueOnce(httpError(409, { code: 'RESOURCE_STATE_CONFLICT', message: 'Conflicto.' })),
    })
    render(<WorkersPage workersApi={api} />)
    await screen.findByText('Ana Ejemplo')

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Nueva Ejemplo' } })
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'nueva@cuidalia.example' } })
    fireEvent.click(screen.getByRole('button', { name: 'Crear trabajador' }))

    expect(await screen.findByText('Trabajador creado correctamente.')).toBeTruthy()
    expect(api.createWorker).toHaveBeenCalledWith({ name: 'Nueva Ejemplo', email: 'nueva@cuidalia.example' })

    fireEvent.click(screen.getByRole('button', { name: 'Crear trabajador' }))
    expect(await screen.findByText('Ya existe una cuenta con ese correo electrónico.')).toBeTruthy()
  })

  it('muestra el detalle con invitación y permite editar solo el nombre', async () => {
    const pending = workerDto({
      _id: 'worker-9',
      name: 'Pendiente Ejemplo',
      accountState: 'pending',
      assignable: false,
      invitation: { status: 'none', expiresAt: null },
    })
    const api = doubleApi({
      getWorkers: vi.fn().mockResolvedValue({ workers: [pending], total: 1 }),
      getWorker: vi.fn().mockResolvedValue(pending),
      updateWorker: vi.fn().mockResolvedValue({ ...pending, name: 'Pendiente Nueva' }),
    })
    render(<WorkersPage workersApi={api} />)
    await screen.findByText('Pendiente Ejemplo')

    fireEvent.click(screen.getByRole('button', { name: 'Ver detalle de Pendiente Ejemplo' }))

    expect(await screen.findByText('Sin invitación')).toBeTruthy()
    expect(screen.getByText('No asignable por estado de cuenta')).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Nuevo nombre'), { target: { value: 'Pendiente Nueva' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar nombre' }))

    expect(await screen.findByText('Nombre actualizado correctamente.')).toBeTruthy()
    expect(api.updateWorker).toHaveBeenCalledWith('worker-9', { name: 'Pendiente Nueva' })
  })

  it('emite la invitación y muestra el enlace una sola vez', async () => {
    const pending = workerDto({
      _id: 'worker-9', accountState: 'pending', assignable: false,
    })
    const api = doubleApi({
      getWorkers: vi.fn().mockResolvedValue({ workers: [pending], total: 1 }),
      getWorker: vi.fn().mockResolvedValue(pending),
    })
    render(<WorkersPage workersApi={api} />)
    await screen.findByText('Ana Ejemplo')

    fireEvent.click(screen.getByRole('button', { name: 'Ver detalle de Ana Ejemplo' }))
    await screen.findByText('Sin invitación')
    fireEvent.click(screen.getByRole('button', { name: 'Emitir invitación' }))

    expect(await screen.findByDisplayValue('https://cuidalia.example/activar#u=worker-1&t=secreto')).toBeTruthy()
    expect(api.issueInvitation).toHaveBeenCalledWith('worker-9')
  })

  it('muestra los impedimentos cuando la desactivación responde 409 con detalles', async () => {
    const api = doubleApi({
      deactivateWorker: vi.fn().mockRejectedValue(httpError(409, {
        code: 'RESOURCE_STATE_CONFLICT',
        message: 'El trabajador tiene visitas sin resolver.',
        details: [{
          visitId: 'visit-1',
          assistedPersonName: 'María Ejemplo',
          startAt: '2027-01-15T08:00:00.000Z',
          endAt: '2027-01-15T09:00:00.000Z',
        }],
        totalBlockedVisits: 1,
      })),
    })
    render(<WorkersPage workersApi={api} />)
    await screen.findByText('Ana Ejemplo')

    fireEvent.click(screen.getByRole('button', { name: 'Ver detalle de Ana Ejemplo' }))
    await screen.findByText('Asignable por estado de cuenta')
    fireEvent.click(screen.getByRole('button', { name: 'Desactivar cuenta' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar desactivación' }))

    expect(await screen.findByText('No se puede desactivar: quedan visitas sin resolver.')).toBeTruthy()
    expect(screen.getByText(/María Ejemplo/)).toBeTruthy()
    expect(screen.getByText(/1 visita sin resolver/)).toBeTruthy()
  })

  it('trata una desactivada como solo lectura en el detalle', async () => {
    const deactivated = workerDto({
      _id: 'worker-7', accountState: 'deactivated', assignable: false, isActive: false,
    })
    const api = doubleApi({
      getWorkers: vi.fn().mockResolvedValue({ workers: [deactivated], total: 1 }),
      getWorker: vi.fn().mockResolvedValue(deactivated),
    })
    render(<WorkersPage workersApi={api} />)
    await screen.findByText('Desactivada')

    fireEvent.click(screen.getByRole('button', { name: 'Ver detalle de Ana Ejemplo' }))

    expect(await screen.findByText('Cuenta desactivada: ficha de solo lectura.')).toBeTruthy()
    expect(screen.queryByLabelText('Nuevo nombre')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Desactivar cuenta' })).toBeNull()
  })

  it('ofrece reintentar cuando la carga inicial falla por red', async () => {
    const api = doubleApi({
      getWorkers: vi.fn()
        .mockRejectedValueOnce(new Error('Network Error'))
        .mockResolvedValue({ workers: [workerDto()], total: 1 }),
    })
    render(<WorkersPage workersApi={api} />)

    expect(await screen.findByText('No se ha podido contactar con el servidor.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Ana Ejemplo')).toBeTruthy()
  })
})
