export function isValidPasswordLength(password) {
  return typeof password === 'string' && password.length > 0 && Buffer.byteLength(password, 'utf8') <= 72
}
