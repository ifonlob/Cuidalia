function normalizeAbsoluteOrigin(raw, name) {
  if (typeof raw !== 'string') {
    throw new Error(`${name} debe ser una URL absoluta con esquema http o https.`)
  }

  const value = raw.trim()
  if (value.length === 0 || value === 'null') {
    throw new Error(`${name} no puede estar vacío ni ser null.`)
  }

  let url
  try {
    url = new URL(value)
  } catch {
    throw new Error(`${name} debe ser una URL absoluta con esquema http o https.`)
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error(`${name} debe usar http o https.`)
  }
  if (url.username || url.password) {
    throw new Error(`${name} no puede incluir credenciales.`)
  }
  if (url.pathname !== '/' || url.search.length > 0 || url.hash.length > 0) {
    throw new Error(`${name} debe ser solo un origen, sin ruta, query ni fragmento.`)
  }

  return url.origin
}

export function parsePublicOrigin(raw) {
  return normalizeAbsoluteOrigin(raw, 'PUBLIC_ORIGIN')
}

export function parseTrustProxy(raw) {
  if (raw === undefined || raw === null || raw === '') return false
  if (typeof raw !== 'string') {
    throw new Error('TRUST_PROXY debe ser un entero no negativo o false.')
  }

  const value = raw.trim()
  if (value === 'false' || value === '0') return false
  if (!/^[1-9]\d*$/.test(value)) {
    throw new Error('TRUST_PROXY debe ser un entero no negativo o false.')
  }

  return Number.parseInt(value, 10)
}

export function loadSecurityConfig(env = process.env) {
  const isProduction = env.NODE_ENV === 'production'
  const rawOrigin = env.PUBLIC_ORIGIN ?? (isProduction ? undefined : 'http://localhost:5173')

  if (rawOrigin === undefined) {
    throw new Error('Falta PUBLIC_ORIGIN en producción.')
  }

  return Object.freeze({
    publicOrigin: parsePublicOrigin(rawOrigin),
    trustProxy: parseTrustProxy(env.TRUST_PROXY),
  })
}
