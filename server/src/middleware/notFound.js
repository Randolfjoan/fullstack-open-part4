// 4.14: a route that does not exist answers 404.
export function notFound(_req, res) {
  res.status(404).json({ error: 'the route does not exist' })
}
