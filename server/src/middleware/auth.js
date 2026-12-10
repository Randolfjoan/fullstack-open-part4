// 4.21, 4.22 and 4.23: the token authentication.
//
// The middleware reads the token from the "Authorization" header, decodes it
// and attaches the user to the request. If the token is missing, invalid or
// expired the request is answered with 401.
import jwt from 'jsonwebtoken'

import { config } from '../config.js'
import { User } from '../models/user.js'

export const tokenExtractor = (req, res, next) => {
  const authorization = req.get('authorization')
  if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
    req.token = authorization.slice(7)
  }
  next()
}

export const userExtractor = async (req, res, next) => {
  try {
    if (!req.token) {
      res.status(401).json({ error: 'the token is missing' })
      return
    }
    const decoded = jwt.verify(req.token, config.secret)
    const user = await User.findById(decoded.id)
    if (!user) {
      res.status(401).json({ error: 'the user of the token does not exist' })
      return
    }
    req.user = user
    next()
  } catch {
    res.status(401).json({ error: 'the token is invalid or has expired' })
  }
}
