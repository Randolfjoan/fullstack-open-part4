// Starts a real MongoDB for the test suite and shuts it down afterwards.
//
// The part 4 tests need a real database: the exercises of the blog list use
// Mongoose, and faking the database would invalidate the verification. If a
// MONGODB_URI is already set it is used as is and no container is touched.
import { spawn, spawnSync } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

const CONTAINER = 'fso-part4-test-db'
const IMAGE = 'mongo:7'
const PORT = '27019'
const URI = `mongodb://127.0.0.1:${PORT}/fso-part4-test`

function docker(...args) {
  return spawnSync('docker', args, { stdio: 'inherit' })
}

async function waitForMongo(attempts = 40) {
  for (let i = 0; i < attempts; i += 1) {
    const probe = spawnSync('docker', [
      'exec', CONTAINER,
      'mongosh', '--quiet', '--eval', 'db.runCommand({ ping: 1 }).ok',
    ], { encoding: 'utf-8' })
    if (probe.status === 0 && String(probe.stdout).includes('1')) return true
    await sleep(1000)
  }
  return false
}

const useExternal = Boolean(process.env.MONGODB_URI)
let started = false

if (!useExternal) {
  docker('rm', '-f', CONTAINER)
  console.log('> starting the test MongoDB')
  docker('run', '-d', '--name', CONTAINER, '-p', `${PORT}:27017`, IMAGE)
  started = true
  if (!(await waitForMongo())) {
    console.error('FAILED: MongoDB did not answer')
    if (started) docker('rm', '-f', CONTAINER)
    process.exit(1)
  }
}

const command = process.argv.slice(2)
const child = spawn(command[0], command.slice(1), {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, MONGODB_URI: useExternal ? process.env.MONGODB_URI : URI },
})

child.on('exit', (code) => {
  if (started) docker('rm', '-f', CONTAINER)
  process.exit(code ?? 0)
})
