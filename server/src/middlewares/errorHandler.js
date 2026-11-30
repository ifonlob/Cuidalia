export function errorHandler(err, _req, res, next) {
  if (res.headersSent) {
    return next(err)
  }

  const status = err.status || 500

  console.error(err)

  return res.status(status).json({
    status: 'error',
    message: status >= 500 ? 'Internal server error' : 'Request error',
  })
}
