// 4.1 and 4.2: the application is started with npm start, and npm run dev
// restarts the server when a source file changes.
//
// 4.15 and onwards: the MongoDB URI comes from MONGODB_URI.
import http from 'node:http'
import { createApp } from './app.js'
import { connectDatabase } from './db.js'

const PORT = process.env.PORT || 3001

async function start() {
  await connectDatabase()
  const app = createApp()
  const server = http.createServer(app)
  server.listen(PORT, () => {
    console.log(`server listening on http://127.0.0.1:${PORT}`)
  })
}

start().catch((error) => {
  console.error('could not start the server:', error.message)
  process.exit(1)
})
