import { checkDbHealth } from '../config/db.js'

export async function getHealth(_req, res) {
  const dbUp = await checkDbHealth()

  if (!dbUp) {
    return res.status(503).json({ status: 'error', db: 'down' })
  }

  return res.status(200).json({ status: 'ok', db: 'up' })
}
