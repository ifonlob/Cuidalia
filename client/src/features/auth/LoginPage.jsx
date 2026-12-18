import { useId, useState } from 'react'
import { Navigate } from 'react-router-dom'

import { useAuth } from './useAuth.js'

const inputClassName = 'h-11 w-full rounded border border-slate-300 bg-white px-3 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700'

function getLoginError(error) {
  if (error?.message === 'COORDINATION_UNSUPPORTED') {
    return 'Tu navegador no admite el inicio de sesión.'
  }

  const response = error?.response
  if (!response) {
    return 'No se ha podido contactar con el servidor. Inténtalo de nuevo.'
  }

  switch (response.status) {
    case 400:
      return response.data?.error?.message ?? 'Revisa el email y la contraseña.'
    case 401:
      return 'Email o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.'
    case 429:
      return 'Demasiados intentos. Espera un momento antes de volver a intentarlo.'
    case 503:
      return 'El servicio no está disponible. Inténtalo más tarde.'
    default:
      return response.status >= 500
        ? 'El servicio no está disponible. Inténtalo más tarde.'
        : 'Ha ocurrido un error inesperado.'
  }
}

export default function LoginPage() {
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState(null)
  const emailId = useId()
  const passwordId = useId()
  const errorId = useId()

  if (auth.status === 'authenticated') {
    return <Navigate to="/cuadrantes" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      await auth.login({ email, password })
    } catch (error) {
      setErrorMessage(getLoginError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-slate-50 px-6 py-10 text-slate-900">
      <section aria-labelledby="login-title" className="w-full max-w-sm space-y-6 rounded border border-slate-200 bg-white p-6">
        <header className="space-y-2">
          <h1 id="login-title" className="text-3xl font-semibold tracking-tight">Iniciar sesión</h1>
          <p className="text-pretty text-slate-600">Accede a CUIDALIA con tu cuenta de coordinación o cuidado.</p>
        </header>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <label htmlFor={emailId} className="block font-medium">Email</label>
            <input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              required
              aria-describedby={errorMessage ? errorId : undefined}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClassName}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor={passwordId} className="block font-medium">Contraseña</label>
            <input
              id={passwordId}
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-describedby={errorMessage ? errorId : undefined}
              className={inputClassName}
            />
          </div>

          {errorMessage && (
            <p id={errorId} role="alert" className="rounded border border-teal-300 bg-teal-50 px-3 py-2 text-slate-800">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full rounded bg-teal-700 px-4 font-medium text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSubmitting ? 'Iniciando sesión…' : 'Iniciar sesión'}
          </button>
        </form>
      </section>
    </main>
  )
}
