// 4.15: the database from the command line.
//
//   node mongo.js <password> <username> <name>   -> adds a user
//   node mongo.js <password> <username>          -> lists the users
//
// The password is NEVER committed: it arrives in the first argument and the
// URI is built in memory.
import mongoose from 'mongoose'

import { User } from './models/user.js'

const password = process.argv[2]
const username = process.argv[3]

if (!password || !username) {
  console.error('usage: node mongo.js <password> <username> [name]')
  process.exit(1)
}

const mongoUri = `mongodb://127.0.0.1:27017/fso-part4`

async function run() {
  await mongoose.connect(mongoUri)

  const name = process.argv[4]

  if (!name) {
    const users = await User.find({})
    users.forEach((user) => {
      console.log('username:', user.username, 'name:', user.name, 'blogs:', user.blogs.length)
    })
    return
  }

  const user = new User({
    username,
    name,
    passwordHash: 'written-by-the-cli',
    blogs: [],
  })
  await user.save()
  console.log('user created:', user.username)
}

run()
  .then(async () => {
    // 4.15: the connection is closed AFTER the work, not before.
    await mongoose.connection.close()
  })
  .catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
