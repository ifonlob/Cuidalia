import { useId } from 'react'

const degreeLabels = new Map([
  ['', 'Sin registrar'],
  ['autonomous', 'Autónoma'],
  ['partial', 'Ayuda parcial'],
  ['total', 'Ayuda total'],
])

export default function ActivityAssistanceField({
  mode,
  eligible = false,
  value,
  onChange,
  isSaving = false,
  saveFailed = false,
}) {
  const fieldId = useId()
  const messageId = `${fieldId}-message`
  const degree = eligible && degreeLabels.has(value) ? value : ''

  if (mode === 'read') {
    return (
      <dl className="text-sm">
        <dt className="font-medium text-slate-700">Grado de ayuda</dt>
        <dd className="mt-1 text-slate-800">{degreeLabels.get(degree)}</dd>
      </dl>
    )
  }

  if (mode !== 'edit') {
    return null
  }

  const disabled = !eligible || isSaving
  const hasMessage = disabled || saveFailed

  function changeDegree(event) {
    const selected = event.target.value
    if (!disabled && degreeLabels.has(selected)) {
      onChange(selected === '' ? null : selected)
    }
  }

  return (
    <div className="grid min-w-0 max-w-xs gap-1">
      <label htmlFor={fieldId} className="text-sm font-medium text-slate-700">
        Grado de ayuda
      </label>
      <select
        id={fieldId}
        className="min-h-11 w-full rounded border border-slate-500 bg-white px-3 text-slate-900 hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:border-slate-500 disabled:bg-slate-100 disabled:text-slate-700"
        value={degree}
        onChange={changeDegree}
        disabled={disabled}
        aria-describedby={hasMessage ? messageId : undefined}
      >
        {Array.from(degreeLabels, ([token, label]) => (
          <option key={token} value={token}>{label}</option>
         ))}
      </select>
      {!eligible && (
        <p id={messageId} className="text-sm text-slate-600">
          Solo puedes registrar el grado cuando conste la actividad como realizada.
        </p>
      )}
      {eligible && isSaving && (
        <p id={messageId} role="status" className="text-sm text-slate-600">Guardando…</p>
      )}
      {eligible && !isSaving && saveFailed && (
        <p id={messageId} role="alert" className="text-sm text-red-800">
          No se ha podido guardar el grado de ayuda. Vuelve a guardar la actividad.
        </p>
      )}
    </div>
  )
}
