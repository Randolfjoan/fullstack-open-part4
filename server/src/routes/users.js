// 4.16 to 4.23: the routes of the users and the login.
//
// 4.16 POST /api/users
// 4.17 GET /api/users
// 4.18 GET /api/users/:id
// 4.19 PUT /api/users/:id
// 4.20 DELETE /api/users/:id
// 4.21 POST /api/login
// 4.22 the token of a wrong password is refused
// 4.23 the token expires
import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import { config } from '../config.js'
import { User } from '../models/user.js'
import { tokenExtractor, userExtractor } from '../middleware/auth.js'

export const usersRouter = express.Router()

usersRouter.post('/', async (req, res) => {
  const { username, name, password } = req.body || {}
  if (!username || !name || !password) {
    res.status(400).json({ error: 'the username, the name and the password are required' })
    return
  }
  const existing = await User.findOne({ username })
  if (existing) {
    res.status(400).json({ error: 'the username is already taken' })
    return
  }
  const user = new User({ username, name, passwordHash: password, blogs: [] })
  await user.save()
  res.status(201).json(user.toSafeObject())
})

usersRouter.get('/', async (_req, res) => {
  const users = await User.find({})
  res.json(users.map((user) => user.toSafeObject()))
})

usersRouter.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) {
    res.status(404).json({ error: 'the user does not exist' })
    return
  }
  res.json(user.toSafeObject())
})

usersRouter.put('/:id', tokenExtractor, userExtractor, async (req, res) => {
  const { name, password } = req.body || {}
  const user = await User.findById(req.params.id)
  if (!user) {
    res.status(404).json({ error: 'the user does not exist' })
    return
  }
  if (name) user.name = name
  if (password) user.passwordHash = password
  await user.save()
  res.json(user.toSafeObject())
})

usersRouter.delete('/:id', tokenExtractor, userExtractor, async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) {
    res.status(404).json({ error: 'the user does not exist' })
    return
  }
  await user.deleteOne()
  res.status(204).end()
})

// 4.21: the login answers a token signed with the secret of the application.
//
// 4.23: the token carries an expiration, so it is not valid forever.
//
// The login lives in its own router because it is mounted at /api/login and
// not under /api/users.
export const loginRouter = express.Router()

loginRouter.post('/', async (req, res) => {
  const { username, password } = req.body || {}
  const user = await User.findOne({ username })
  const valid = user && (await bcrypt.compare(password || '', user.passwordHash))
  if (!valid) {
    res.status(401).json({ error: 'the username or the password is wrong' })
    return
  }
  const token = jwt.sign({ id: user._id.toString(), username: user.username }, config.secret, {
    expiresIn: config.tokenTime,
  })
  res.json({ token })
})
