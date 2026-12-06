export const ACCESS_TOKEN_ALGORITHM = 'HS256'

export function loadJwtConfig(env = process.env) {
  const encoded = env.JWT_SECRET
  const secret = typeof encoded === 'string' ? Buffer.from(encoded, 'base64') : null

  if (!secret || secret.length < 32 || secret.toString('base64') !== encoded) {
    throw new Error('JWT_SECRET debe contener al menos 32 bytes en Base64 estándar.')
  }

  return Object.freeze({
    secret,
    algorithm: ACCESS_TOKEN_ALGORITHM,
    issuer: 'cuidalia-api',
    audience: 'cuidalia-api',
    maxAccessLifetimeSeconds: 900,
  })
}
