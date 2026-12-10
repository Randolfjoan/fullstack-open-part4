// 4.3 to 4.7: the unit tests of the helper functions.
//
// They run without a database: the helpers receive the model as an argument,
// so a small in-memory stand-in is enough. That is the whole point of
// exercises 4.3 to 4.7.
import { describe, expect, it } from 'vitest'

import {
  listBlogs,
  findBlogById,
  createBlog,
  updateBlog,
  removeBlog,
  addBlogToUser,
} from '../src/utils/listHelpers.js'

function fakeModel(rows = []) {
  const model = function Model(data) {
    Object.assign(this, data)
  }

  const instances = rows.map((row) => new model(row))

  model.find = () => ({ exec: async () => instances })
  model.findById = (id) => ({
    exec: async () => instances.find((row) => String(row.id) === String(id)) || null,
  })
  model.prototype.save = async function save() {
    return this
  }
  model.prototype.deleteOne = async function deleteOne() {
    this.deleted = true
  }
  model.prototype.set = function set(next) {
    Object.assign(this, next)
  }

  return model
}

describe('Helper functions and unit tests (4.3 to 4.7)', () => {
  it('lists the blogs (4.3)', async () => {
    const Blog = fakeModel([{ id: '1', title: 'First' }])
    const blogs = await listBlogs(Blog)
    expect(blogs).toHaveLength(1)
    expect(blogs[0].title).toBe('First')
  })

  it('finds a blog by its id (4.4)', async () => {
    const Blog = fakeModel([{ id: '1', title: 'First' }])
    const blog = await findBlogById(Blog, '1')
    expect(blog.title).toBe('First')
  })

  it('answers null when the blog does not exist (4.4)', async () => {
    const Blog = fakeModel([])
    expect(await findBlogById(Blog, 'nope')).toBeNull()
  })

  it('creates a blog (4.5)', async () => {
    const Blog = fakeModel()
    const created = await createBlog(Blog, { title: 'Blog', author: 'Arto' })
    expect(created.title).toBe('Blog')
    expect(created.author).toBe('Arto')
  })

  it('updates a blog (4.6)', async () => {
    const Blog = fakeModel([{ id: '1', title: 'Old' }])
    const updated = await updateBlog(Blog, '1', { title: 'New' })
    expect(updated.title).toBe('New')
  })

  it('answers null when the blog to update does not exist (4.6)', async () => {
    const Blog = fakeModel([])
    expect(await updateBlog(Blog, 'nope', { title: 'x' })).toBeNull()
  })

  it('deletes a blog (4.7)', async () => {
    const Blog = fakeModel([{ id: '1', title: 'Blog' }])
    const removed = await removeBlog(Blog, '1')
    expect(removed.deleted).toBe(true)
  })

  it('answers null when the blog to delete does not exist (4.7)', async () => {
    const Blog = fakeModel([])
    expect(await removeBlog(Blog, 'nope')).toBeNull()
  })

  it('adds a blog to the user (4.7)', async () => {
    const User = fakeModel()
    const user = { blogs: [], save: async () => user }
    const blog = { _id: 'abc' }
    const updated = await addBlogToUser(User, user, blog)
    expect(updated.blogs).toHaveLength(1)
    expect(updated.blogs[0]).toBe('abc')
  })
})
