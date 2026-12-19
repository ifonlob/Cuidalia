import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ActivateAccountPage from './ActivateAccountPage.jsx'

const VALID_HASH = '#u=507f1f77bcf86cd799439012&t=' + 'A'.repeat(43)

beforeEach(() => {
  window.history.replaceState({}, '', '/activar')
})

afterEach(() => {
  cleanup()
  window.history.replaceState({}, '', '/activar')
})

function renderPage(activateAccount = vi.fn()) {
  return render(
    <MemoryRouter>
      <ActivateAccountPage activateAccount={activateAccount} />
    </MemoryRouter>,
  )
}

function fillPasswords(password = 'clave-nueva-larga-15', confirm = password) {
  fireEvent.change(screen.getByLabelText('Contraseña nueva'), { target: { value: password } })
  fireEvent.change(screen.getByLabelText('Confirmar contraseña'), { target: { value: confirm } })
}

describe('ActivateAccountPage', () => {
  it('lee el destinatario y el token del fragmento y lo retira de la URL', () => {
    window.history.replaceState({}, '', `/activar${VALID_HASH}`)
    renderPage()

    expect(window.location.hash).toBe('')
    expect(screen.getByRole('heading', { name: 'Activar cuenta' })).toBeTruthy()
  })

  it('sin enlace completo muestra un error genérico sin formulario utilizable', () => {
    renderPage()

    expect(screen.getByRole('alert').textContent).toContain('enlace no es válido')
    expect(screen.queryByLabelText('Contraseña nueva')).toBeNull()
  })

  it('envía la activación y anuncia el éxito sin iniciar sesión', async () => {
    const activateAccount = vi.fn().mockResolvedValue()
    window.history.replaceState({}, '', `/activar${VALID_HASH}`)
    renderPage(activateAccount)

    fillPasswords()
    fireEvent.click(screen.getByRole('button', { name: 'Activar cuenta' }))

    await waitFor(() => {
      expect(activateAccount).toHaveBeenCalledWith({
        userId: '507f1f77bcf86cd799439012',
        token: 'A'.repeat(43),
        password: 'clave-nueva-larga-15',
      })
    })
    expect(await screen.findByRole('status')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Ir a iniciar sesión' }).getAttribute('href')).toBe('/login')
  })

  it('no envía si las contraseñas no coinciden', async () => {
    const activateAccount = vi.fn()
    window.history.replaceState({}, '', `/activar${VALID_HASH}`)
    renderPage(activateAccount)

    fillPasswords('clave-nueva-larga-15', 'distinta-clave-larga')
    fireEvent.click(screen.getByRole('button', { name: 'Activar cuenta' }))

    expect((await screen.findByRole('alert')).textContent).toContain('no coinciden')
    expect(activateAccount).not.toHaveBeenCalled()
  })

  it('traduce un enlace rechazado a un error genérico sin exponer el token', async () => {
    const activateAccount = vi.fn().mockRejectedValue({
      response: { status: 400, data: { error: { code: 'INVITATION_INVALID' } } },
    })
    window.history.replaceState({}, '', `/activar${VALID_HASH}`)
    renderPage(activateAccount)

    fillPasswords()
    fireEvent.click(screen.getByRole('button', { name: 'Activar cuenta' }))

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('enlace no es válido')
    expect(document.body.textContent).not.toContain('A'.repeat(43))
  })

  it('no persiste el token ni la contraseña en el almacenamiento del navegador', async () => {
    const activateAccount = vi.fn().mockResolvedValue()
    window.history.replaceState({}, '', `/activar${VALID_HASH}`)
    renderPage(activateAccount)

    fillPasswords()
    fireEvent.click(screen.getByRole('button', { name: 'Activar cuenta' }))

    await screen.findByRole('status')
    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
  })

  it('traduce el bloqueo temporal 429 a un mensaje de espera', async () => {
    const activateAccount = vi.fn().mockRejectedValue({ response: { status: 429 } })
    window.history.replaceState({}, '', `/activar${VALID_HASH}`)
    renderPage(activateAccount)

    fillPasswords()
    fireEvent.click(screen.getByRole('button', { name: 'Activar cuenta' }))

    expect((await screen.findByRole('alert')).textContent).toContain('Demasiados intentos')
  })
})
