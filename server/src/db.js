// 4.15 and onwards: connection to MongoDB with Mongoose.
//
// The URI comes from MONGODB_URI (a .env file or an environment variable).
import mongoose from 'mongoose'

import { config } from './config.js'

export async function connectDatabase(uri = config.mongoUri) {
  mongoose.set('strictQuery', true)
  await mongoose.connect(uri)
  console.log('connected to MongoDB')
}

export async function disconnectDatabase() {
  await mongoose.connection.close()
}
