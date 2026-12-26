import { useEffect, useState } from 'react'

// Ficha del trabajador (#223): incremento independiente, todavía no montada
// en App ni en rutas porque la navegación global es S4-07 (#215, Pablo).
// Recibe workersApi inyectado (en pruebas, un doble explícito); la
// protección de ruta por rol se decidirá al integrarla, sin deducir aquí
// permisos, caducidades ni elegibilidad: todo estado viene del servidor.

const PAGE_LIMIT = 50

const ACCOUNT_STATE_LABELS = {
  active: 'Activa',
  pending: 'Pendiente',
  invited: 'Invitada',
  deactivated: 'Desactivada',
}

const inputClassName = 'min-h-11 rounded border border-slate-300 px-3 py-2'
const buttonClassName = 'min-h-11 shrink-0 rounded border border-teal-200 bg-slate-50 px-3 font-medium text-slate-700 hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 active:bg-teal-200 disabled:opacity-50'

function isCancellation(error) {
  return error?.name === 'CanceledError' || error?.name === 'AbortError' || error?.code === 'ERR_CANCELED'
}

function loadErrorInfo(error) {
  const response = error?.response
  if (!response) {
    return { message: 'No se ha podido contactar con el servidor.', retryable: true }
  }
  if (response.status === 401) return { message: 'La sesión no es válida. Inicia sesión de nuevo.', retryable: false }
  if (response.status === 403) return { message: 'No tienes permiso para consultar el directorio.', retryable: false }
  if (response.status === 503) return { message: 'El servicio no está disponible. Inténtalo más tarde.', retryable: true }
  return { message: 'Se ha producido un error inesperado.', retryable: response.status >= 500 }
}

function formatDateTime(iso) {
  if (!iso) return null
  return new Date(iso).toLocaleString('es-ES', { timeZone: 'Europe/Madrid' })
}

function invitationText(worker) {
  if (worker.invitation?.status === 'pending') {
    return `Vigente hasta ${formatDateTime(worker.invitation.expiresAt)}`
  }
  if (worker.invitation?.status === 'expired') {
    return `Caducada el ${formatDateTime(worker.invitation.expiresAt)}`
  }
  return 'Sin invitación'
}

export default function WorkersPage({ workersApi }) {
  const [listState, setListState] = useState({ status: 'loading', workers: [], total: 0, error: null })
  const [searchInput, setSearchInput] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [includeDeactivated, setIncludeDeactivated] = useState(false)
  const [offset, setOffset] = useState(0)
  const [retryNonce, setRetryNonce] = useState(0)

  const [selected, setSelected] = useState(null)
  const [editName, setEditName] = useState('')
  const [editMessage, setEditMessage] = useState(null)
  const [activationUrl, setActivationUrl] = useState(null)
  const [confirmingDeactivate, setConfirmingDeactivate] = useState(false)
  const [blockers, setBlockers] = useState(null)
  const [deactivatedMessage, setDeactivatedMessage] = useState(null)

  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [createMessage, setCreateMessage] = useState(null)

  useEffect(() => {
    if (!workersApi || typeof workersApi.getWorkers !== 'function') {
      throw new TypeError('WorkersPage necesita una workersApi con getWorkers.')
    }
    const controller = new AbortController()

    workersApi.getWorkers({
      q: appliedQuery || undefined,
      limit: PAGE_LIMIT,
      offset,
      includeDeactivated: includeDeactivated || undefined,
      signal: controller.signal,
    })
      .then(({ workers, total }) => {
        setListState({ status: 'ready', workers, total, error: null })
      })
      .catch((error) => {
        if (isCancellation(error)) return
        setListState({ status: 'error', workers: [], total: 0, error: loadErrorInfo(error) })
      })

    return () => controller.abort()
  }, [workersApi, appliedQuery, includeDeactivated, offset, retryNonce])

  function markLoading() {
    setListState((previous) => ({ ...previous, status: 'loading', error: null }))
  }

  function reloadList() {
    markLoading()
    setRetryNonce((value) => value + 1)
  }

  async function handleSelect(workerId) {
    try {
      const detail = await workersApi.getWorker(workerId)
      setSelected(detail)
      setEditName(detail.name)
      setEditMessage(null)
      setActivationUrl(null)
      setConfirmingDeactivate(false)
      setBlockers(null)
      setDeactivatedMessage(null)
    } catch {
      setSelected(null)
    }
  }

  async function handleCreate(event) {
    event.preventDefault()
    setCreateMessage(null)
    try {
      await workersApi.createWorker({ name: newName.trim(), email: newEmail.trim() })
      setCreateMessage({ kind: 'success', text: 'Trabajador creado correctamente.' })
      reloadList()
    } catch (error) {
      const status = error?.response?.status
      if (status === 409) {
        setCreateMessage({ kind: 'error', text: 'Ya existe una cuenta con ese correo electrónico.' })
      } else if (status === 400) {
        setCreateMessage({ kind: 'error', text: 'Revisa los datos introducidos.' })
      } else {
        setCreateMessage({ kind: 'error', text: loadErrorInfo(error).message })
      }
    }
  }

  async function handleEdit(event) {
    event.preventDefault()
    setEditMessage(null)
    try {
      const updated = await workersApi.updateWorker(selected._id, { name: editName.trim() })
      setSelected(updated)
      setEditMessage({ kind: 'success', text: 'Nombre actualizado correctamente.' })
      reloadList()
    } catch (error) {
      const status = error?.response?.status
      setEditMessage({
        kind: 'error',
        text: status === 400 ? 'Revisa el nombre introducido.' : loadErrorInfo(error).message,
      })
    }
  }

  async function handleIssueInvitation() {
    try {
      const invitation = await workersApi.issueInvitation(selected._id)
      setActivationUrl(invitation.activationUrl)
    } catch {
      setActivationUrl(null)
    }
  }

  async function handleDeactivate() {
    setConfirmingDeactivate(false)
    setBlockers(null)
    setDeactivatedMessage(null)
    try {
      const updated = await workersApi.deactivateWorker(selected._id)
      setSelected(updated)
      setDeactivatedMessage('Cuenta desactivada correctamente.')
      reloadList()
    } catch (error) {
      const contractError = error?.response?.data?.error
      if (error?.response?.status === 409 && Array.isArray(contractError?.details)) {
        setBlockers(contractError)
      } else {
        setBlockers(null)
      }
    }
  }

  const isDeactivated = selected?.accountState === 'deactivated'

  return (
    <main className="mx-auto w-full max-w-5xl p-4">
      <h1 className="text-2xl font-semibold">Trabajadores</h1>

      <form
        className="mt-4 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          markLoading()
          setOffset(0)
          setAppliedQuery(searchInput.trim())
          setRetryNonce((value) => value + 1)
        }}
      >
        <label className="flex flex-col gap-1">
          Buscar por nombre o correo
          <input
            className={inputClassName}
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={includeDeactivated}
            onChange={(event) => {
              markLoading()
              setOffset(0)
              setIncludeDeactivated(event.target.checked)
            }}
          />
          Incluir cuentas desactivadas
        </label>
        <button type="submit" className={buttonClassName}>Buscar</button>
      </form>

      {listState.status === 'loading' && <p className="mt-4">Cargando trabajadores…</p>}

      {listState.status === 'error' && (
        <div className="mt-4" role="alert">
          <p>{listState.error.message}</p>
          {listState.error.retryable && (
            <button type="button" className={buttonClassName} onClick={reloadList}>
              Reintentar
            </button>
          )}
        </div>
      )}

      {listState.status === 'ready' && listState.workers.length === 0 && (
        <p className="mt-4">No se han encontrado trabajadores.</p>
      )}

      {listState.status === 'ready' && listState.workers.length > 0 && (
        <>
          <ul className="mt-4 divide-y">
            {listState.workers.map((worker) => (
              <li key={worker._id} className="flex flex-wrap items-center gap-3 py-2">
                <button
                  type="button"
                  className="font-medium text-teal-800 underline"
                  aria-label={`Ver detalle de ${worker.name}`}
                  onClick={() => handleSelect(worker._id)}
                >
                  {worker.name}
                </button>
                <span>{worker.email}</span>
                <span>{ACCOUNT_STATE_LABELS[worker.accountState] ?? worker.accountState}</span>
                <span>{worker.assignable ? 'Asignable' : 'No asignable'}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              className={buttonClassName}
              disabled={offset === 0}
              onClick={() => { markLoading(); setOffset((value) => Math.max(0, value - PAGE_LIMIT)) }}
            >
              Anterior
            </button>
            <button
              type="button"
              className={buttonClassName}
              disabled={offset + listState.workers.length >= listState.total}
              onClick={() => { markLoading(); setOffset((value) => value + PAGE_LIMIT) }}
            >
              Siguiente
            </button>
            <span>{`Total: ${listState.total}`}</span>
          </div>
        </>
      )}

      <section aria-labelledby="alta-trabajador" className="mt-8">
        <h2 id="alta-trabajador" className="text-xl font-semibold">Alta de trabajador</h2>
        <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={handleCreate}>
          <label className="flex flex-col gap-1">
            Nombre
            <input
              className={inputClassName}
              type="text"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1">
            Correo electrónico
            <input
              className={inputClassName}
              type="email"
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
            />
          </label>
          <button type="submit" className={buttonClassName}>Crear trabajador</button>
        </form>
        {createMessage && <p role="status" className="mt-2">{createMessage.text}</p>}
      </section>

      {selected && (
        <section aria-labelledby="detalle-trabajador" className="mt-8">
          <h2 id="detalle-trabajador" className="text-xl font-semibold">Detalle del trabajador</h2>
          <dl className="mt-3 grid gap-1">
            <div><dt className="font-medium">Nombre</dt><dd>{selected.name}</dd></div>
            <div><dt className="font-medium">Correo</dt><dd>{selected.email}</dd></div>
            <div><dt className="font-medium">Estado</dt><dd>{ACCOUNT_STATE_LABELS[selected.accountState] ?? selected.accountState}</dd></div>
            <div><dt className="font-medium">Invitación</dt><dd>{invitationText(selected)}</dd></div>
            <div>
              <dt className="font-medium">Asignabilidad por estado de cuenta</dt>
              <dd>{selected.assignable ? 'Asignable por estado de cuenta' : 'No asignable por estado de cuenta'}</dd>
            </div>
          </dl>

          {isDeactivated ? (
            <p className="mt-3">Cuenta desactivada: ficha de solo lectura.</p>
          ) : (
            <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={handleEdit}>
              <label className="flex flex-col gap-1">
                Nuevo nombre
                <input
                  className={inputClassName}
                  type="text"
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                />
              </label>
              <button type="submit" className={buttonClassName}>Guardar nombre</button>
            </form>
          )}
          {editMessage && <p role="status" className="mt-2">{editMessage.text}</p>}

          {(selected.accountState === 'pending' || selected.accountState === 'invited') && (
            <div className="mt-4">
              <button type="button" className={buttonClassName} onClick={handleIssueInvitation}>
                Emitir invitación
              </button>
              {activationUrl && (
                <label className="mt-2 flex flex-col gap-1">
                  Enlace de activación (mostrado una sola vez)
                  <input className={inputClassName} type="text" readOnly value={activationUrl} />
                </label>
              )}
            </div>
          )}

          {selected.accountState === 'active' && (
            <div className="mt-4">
              {!confirmingDeactivate ? (
                <button type="button" className={buttonClassName} onClick={() => setConfirmingDeactivate(true)}>
                  Desactivar cuenta
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <p>¿Seguro que quieres desactivar esta cuenta?</p>
                  <button type="button" className={buttonClassName} onClick={handleDeactivate}>
                    Confirmar desactivación
                  </button>
                  <button type="button" className={buttonClassName} onClick={() => setConfirmingDeactivate(false)}>
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          )}

          {deactivatedMessage && <p role="status" className="mt-2">{deactivatedMessage}</p>}

          {blockers && (
            <div className="mt-3" role="alert">
              <p>No se puede desactivar: quedan visitas sin resolver.</p>
              <ul className="mt-1 list-disc pl-5">
                {blockers.details.map((detail) => (
                  <li key={detail.visitId}>
                    {`${detail.assistedPersonName ?? 'Persona atendida'} — ${formatDateTime(detail.startAt)}`}
                  </li>
                ))}
              </ul>
              <p>{`Total bloqueado: ${blockers.totalBlockedVisits ?? blockers.details.length} ${blockers.totalBlockedVisits === 1 ? 'visita sin resolver' : 'visitas sin resolver'}`}</p>
            </div>
          )}
        </section>
      )}
    </main>
  )
}
