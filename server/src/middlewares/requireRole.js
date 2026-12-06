export function requireRole(...allowedRoles) {
  if (allowedRoles.length === 0 || !allowedRoles.every((role) => role === 'coordinador' || role === 'cuidador')) {
    throw new TypeError('requireRole necesita uno o más roles válidos del MVP.')
  }

  return function authorizeRole(req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        error: { code: 'SESSION_INVALID', message: 'No hay una sesión autenticada.' },
      })
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: { code: 'INSUFFICIENT_ROLE', message: 'Tu rol no permite esta operación.' },
      })
    }
    return next()
  }
}
