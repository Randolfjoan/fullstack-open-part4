// 4.18: the error handling lives in its own middleware.
//
// 4.16: the validation errors and the duplicated username answer 400 with the
// reason.
//
// 4.14: an id that does not exist answers 404 and an unexpected failure
// answers 500.
export function errorHandler(error, _req, res, _next) {
  if (error.name === 'ValidationError') {
    res.status(400).json({ error: error.message })
    return
  }
  if (error.code === 11000) {
    res.status(400).json({ error: 'the username is already taken' })
    return
  }
  if (error.name === 'CastError') {
    res.status(400).json({ error: 'the id does not have the shape of an ObjectId' })
    return
  }
  res.status(500).json({ error: 'the server could not answer the request' })
}
