export function notFound(_req, _res, next) {
  return next(Object.assign(new Error('Recurso no encontrado.'), { status: 404 }))
}
