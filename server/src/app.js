// The Express application factory.
//
// 4.2: the routes are mounted here, and index.js only starts the server.
//
// 4.8: morgan logs every request.
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import path from 'node:path'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { blogsRouter } from './routes/blogs.js'
import { usersRouter, loginRouter } from './routes/users.js'
import { notFound } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const frontendDist = path.resolve(here, '../../apps/bloglist/dist')
const indexHtml = path.join(frontendDist, 'index.html')

export function createApp() {
  const app = express()

  app.use(cors())
  app.use(express.json())
  app.use(morgan('tiny'))

  app.get('/healthz', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.use('/api/blogs', blogsRouter)
  app.use('/api/users', usersRouter)
  app.use('/api/login', loginRouter)

  // The backend serves the production build of the frontend, so the whole
  // application runs from a single origin.
  app.use(express.static(frontendDist))

  app.get('/', (_req, res) => {
    if (!existsSync(indexHtml)) {
      res.status(503).json({ error: 'the frontend build is not available' })
      return
    }
    res.sendFile(indexHtml)
  })

  app.use(notFound)
  app.use(errorHandler)

  return app
}
