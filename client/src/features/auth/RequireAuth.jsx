import { Navigate, Outlet } from 'react-router-dom'

import { useAuth } from './useAuth.js'

export default function RequireAuth() {
  const auth = useAuth()

  if (auth.status === 'checking') {
    return (
      <p role="status" className="p-6 text-slate-600">
        Comprobando sesión…
      </p>
    )
  }

  if (auth.status === 'unauthenticated') {
    return <Navigate to="/login" replace />
  }

  if (auth.status === 'unavailable') {
    return (
      <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center">
        <p role="alert" className="text-slate-800">
          No se ha podido comprobar la sesión. Inténtalo de nuevo.
        </p>
        <button
          type="button"
          onClick={() => auth.retry()}
          className="h-11 rounded bg-teal-700 px-4 font-medium text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          Reintentar
        </button>
      </main>
    )
  }

  return <Outlet />
}
