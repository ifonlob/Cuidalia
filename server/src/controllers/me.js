export function getMe(req, res) {
  return res.json({ user: req.user })
}
