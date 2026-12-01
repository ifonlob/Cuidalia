import { useEffect, useState } from 'react'

const LOADING_MESSAGE = 'Consultando la API…'
const SUCCESS_MESSAGE = 'La API responde y MongoDB también.'
const DB_DOWN_MESSAGE = 'La API responde, pero MongoDB no está disponible.'
const ERROR_MESSAGE = 'No se ha podido consultar la API.'

function App() {
  const [message, setMessage] = useState(LOADING_MESSAGE)

  useEffect(() => {
    const controller = new AbortController()

    async function loadHealth() {
      try {
        const response = await fetch('/api/health', { signal: controller.signal })

        if (response.status === 503) {
          setMessage(DB_DOWN_MESSAGE)
          return
        }

        if (response.status === 200) {
          const body = await response.json()
          const isValid = body?.status === 'ok' && body?.db === 'up'
          setMessage(isValid ? SUCCESS_MESSAGE : ERROR_MESSAGE)
          return
        }

        setMessage(ERROR_MESSAGE)
      } catch {
        if (!controller.signal.aborted) {
          setMessage(ERROR_MESSAGE)
        }
      }
    }

    loadHealth()

    return () => controller.abort()
  }, [])

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center text-slate-900">
      <h1 className="text-5xl font-semibold tracking-tight text-balance">Cuidalia</h1>
      <p className="max-w-md text-lg text-pretty text-slate-600">
        Coordinación de turnos y sustituciones en ayuda a domicilio.
      </p>
      <p role="status" aria-live="polite" className="text-base text-slate-700">
        {message}
      </p>
    </main>
  )
}

export default App
