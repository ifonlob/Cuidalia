import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'

const inputClassName = 'h-11 w-full rounded border border-slate-300 bg-white px-3 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700'

function readInvitationFromHash() {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const userId = params.get('u')
  const token = params.get('t')
  if (!userId || !token) return null
  return { userId, token }
}

function getActivationError(error) {
  const response = error?.response
  if (!response) return 'No se ha podido contactar con el servidor. Inténtalo de nuevo.'
  if (response.status === 429) {
    return 'Demasiados intentos. Espera un momento antes de volver a intentarlo.'
  }
  if (response.status === 400 && response.data?.error?.code === 'INVITATION_INVALID') {
    return 'Este enlace no es válido o ha caducado. Pide una nueva invitación a coordinación.'
  }
  if (response.status === 400) {
    return 'Revisa la contraseña introducida.'
  }
  return response.status >= 500
    ? 'El servicio no está disponible. Inténtalo más tarde.'
    : 'Ha ocurrido un error inesperado.'
}

// El token llega en el fragmento y solo vive en memoria: se retira de la
// URL en cuanto se lee y nunca se persiste ni se muestra.
export default function ActivateAccountPage({ activateAccount }) {
  const [invitation] = useState(readInvitationFromHash)
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isActivated, setIsActivated] = useState(false)
  const [errorMessage, setErrorMessage] = useState(
    invitation ? null : 'Este enlace no es válido o ha caducado. Pide una nueva invitación a coordinación.',
  )
  const passwordId = useId()
  const confirmationId = useId()
  const errorId = useId()

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting || !invitation) return

    if (password !== confirmation) {
      setErrorMessage('Las contraseñas no coinciden.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)
    try {
      await activateAccount({ userId: invitation.userId, token: invitation.token, password })
      setIsActivated(true)
    } catch (error) {
      setErrorMessage(getActivationError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-slate-50 px-6 py-10 text-slate-900">
      <section aria-labelledby="activate-title" className="w-full max-w-sm space-y-6 rounded border border-slate-200 bg-white p-6">
        <header className="space-y-2">
          <h1 id="activate-title" className="text-3xl font-semibold tracking-tight">Activar cuenta</h1>
          <p className="text-pretty text-slate-600">Fija la contraseña de tu cuenta para poder iniciar sesión.</p>
        </header>

        {!invitation ? (
          <p id={errorId} role="alert" className="rounded border border-teal-300 bg-teal-50 px-3 py-2 text-slate-800">
            {errorMessage}
          </p>
        ) : isActivated ? (
          <div role="status" className="space-y-3">
            <p className="font-medium">Cuenta activada correctamente.</p>
            <Link
              to="/login"
              className="inline-flex h-11 items-center justify-center rounded bg-teal-700 px-4 font-medium text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Ir a iniciar sesión
            </Link>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <label htmlFor={passwordId} className="block font-medium">Contraseña nueva</label>
              <input
                id={passwordId}
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={15}
                aria-describedby={errorMessage ? errorId : undefined}
                className={inputClassName}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor={confirmationId} className="block font-medium">Confirmar contraseña</label>
              <input
                id={confirmationId}
                name="passwordConfirmation"
                type="password"
                autoComplete="new-password"
                required
                minLength={15}
                aria-describedby={errorMessage ? errorId : undefined}
                className={inputClassName}
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
              />
            </div>

            {errorMessage && (
              <p id={errorId} role="alert" className="rounded border border-teal-300 bg-teal-50 px-3 py-2 text-slate-800">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !invitation}
              className="h-11 w-full rounded bg-teal-700 px-4 font-medium text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? 'Activando cuenta…' : 'Activar cuenta'}
            </button>
          </form>
        )}
      </section>
    </main>
  )
}
