// 4.15 and 4.16: the validations of the user model.
import mongoose from 'mongoose'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { User } from '../src/models/user.js'

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI)
})

afterAll(async () => {
  await mongoose.connection.close()
})

describe('User model (4.15 and 4.16)', () => {
  it('requires the username', async () => {
    const user = new User({ name: 'Arto', passwordHash: 'x' })
    await expect(user.validate()).rejects.toThrow()
  })

  it('requires the name', async () => {
    const user = new User({ username: 'arto', passwordHash: 'x' })
    await expect(user.validate()).rejects.toThrow()
  })

  it('hashes the password when the user is saved', async () => {
    const user = new User({ username: 'arto', name: 'Arto', passwordHash: 'sekret' })
    await user.save()
    expect(user.passwordHash).not.toBe('sekret')
    expect(user.passwordHash.length).toBeGreaterThan(20)
    await User.deleteMany({})
  })

  it('never returns the password hash', async () => {
    const user = new User({ username: 'arto', name: 'Arto', passwordHash: 'sekret' })
    await user.save()
    expect(user.toSafeObject().passwordHash).toBeUndefined()
    await User.deleteMany({})
  })
})
