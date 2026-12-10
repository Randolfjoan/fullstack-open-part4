// 4.8 to 4.23: the tests of the backend with supertest.
//
// They need a real MongoDB, which the test wrapper starts in a container.
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { createApp } from '../src/app.js'
import { User } from '../src/models/user.js'
import { Blog } from '../src/models/blog.js'

let app

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI)
  app = createApp()
})

afterAll(async () => {
  await mongoose.connection.close()
})

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})
})

const createUser = async () => {
  const response = await request(app)
    .post('/api/users')
    .send({ username: 'arto', name: 'Arto Hellas', password: 'sekret' })
  expect(response.status).toBe(201)
  const login = await request(app)
    .post('/api/login')
    .send({ username: 'arto', password: 'sekret' })
  expect(login.status).toBe(200)
  return login.body.token
}

describe('Blog List API (4.8 to 4.23)', () => {
  it('GET /api/blogs returns the list (4.8)', async () => {
    const res = await request(app).get('/api/blogs')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  it('POST /api/blogs creates a blog (4.9)', async () => {
    const token = await createUser()
    const res = await request(app)
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Blog', author: 'Arto', url: 'https://example.com' })
    expect(res.status).toBe(201)
    expect(res.body.title).toBe('Blog')
  })

  it('POST /api/blogs without a token answers 401 (4.22)', async () => {
    const res = await request(app)
      .post('/api/blogs')
      .send({ title: 'Blog', author: 'Arto' })
    expect(res.status).toBe(401)
  })

  it('GET /api/blogs/:id returns the blog (4.10)', async () => {
    const token = await createUser()
    const created = await request(app)
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Blog', author: 'Arto' })
    const res = await request(app).get(`/api/blogs/${created.body.id}`)
    expect(res.status).toBe(200)
    expect(res.body.id).toBe(created.body.id)
  })

  it('PUT /api/blogs/:id updates the blog (4.11)', async () => {
    const token = await createUser()
    const created = await request(app)
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Blog', author: 'Arto' })
    const res = await request(app)
      .put(`/api/blogs/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated', url: 'https://example.com/2' })
    expect(res.status).toBe(200)
    expect(res.body.title).toBe('Updated')
  })

  it('DELETE /api/blogs/:id deletes the blog (4.12)', async () => {
    const token = await createUser()
    const created = await request(app)
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Blog', author: 'Arto' })
    const res = await request(app)
      .delete(`/api/blogs/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(204)
    const list = await request(app).get('/api/blogs')
    expect(list.body).toHaveLength(0)
  })

  it('GET /api/blogs/author/:author lists the blogs of one author (4.13)', async () => {
    const token = await createUser()
    await request(app)
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Arto blog', author: 'Arto' })
    await request(app)
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Other blog', author: 'Someone' })
    const res = await request(app).get('/api/blogs/author/Arto')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
  })

  it('POST /api/users creates a user (4.16)', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ username: 'arto', name: 'Arto Hellas', password: 'sekret' })
    expect(res.status).toBe(201)
    expect(res.body.username).toBe('arto')
    expect(res.body.passwordHash).toBeUndefined()
  })

  it('POST /api/users with a taken username answers 400 (4.16)', async () => {
    await request(app)
      .post('/api/users')
      .send({ username: 'arto', name: 'Arto Hellas', password: 'sekret' })
    const res = await request(app)
      .post('/api/users')
      .send({ username: 'arto', name: 'Other', password: 'sekret' })
    expect(res.status).toBe(400)
  })

  it('GET /api/users lists the users (4.17)', async () => {
    await request(app)
      .post('/api/users')
      .send({ username: 'arto', name: 'Arto Hellas', password: 'sekret' })
    const res = await request(app).get('/api/users')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
  })

  it('GET /api/users/:id answers 404 when the user does not exist (4.18)', async () => {
    const res = await request(app).get('/api/users/000000000000000000000000')
    expect(res.status).toBe(404)
  })

  it('PUT /api/users/:id updates the user (4.19)', async () => {
    const token = await createUser()
    const created = await request(app)
      .post('/api/users')
      .send({ username: 'mary', name: 'Mary', password: 'sekret' })
    const res = await request(app)
      .put(`/api/users/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Mary Louder' })
    expect(res.status).toBe(200)
    expect(res.body.name).toBe('Mary Louder')
  })

  it('DELETE /api/users/:id deletes the user (4.20)', async () => {
    const token = await createUser()
    const created = await request(app)
      .post('/api/users')
      .send({ username: 'mary', name: 'Mary', password: 'sekret' })
    const res = await request(app)
      .delete(`/api/users/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(204)
  })

  it('POST /api/login answers a token (4.21)', async () => {
    await request(app)
      .post('/api/users')
      .send({ username: 'arto', name: 'Arto Hellas', password: 'sekret' })
    const res = await request(app)
      .post('/api/login')
      .send({ username: 'arto', password: 'sekret' })
    expect(res.status).toBe(200)
    expect(typeof res.body.token).toBe('string')
  })

  it('POST /api/login with a wrong password answers 401 (4.22)', async () => {
    await request(app)
      .post('/api/users')
      .send({ username: 'arto', name: 'Arto Hellas', password: 'sekret' })
    const res = await request(app)
      .post('/api/login')
      .send({ username: 'arto', password: 'wrong' })
    expect(res.status).toBe(401)
  })

  it('a route that does not exist answers 404', async () => {
    const res = await request(app).get('/does-not-exist')
    expect(res.status).toBe(404)
  })
})
