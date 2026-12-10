// 4.1 to 4.12: the routes of the blog list.
//
// 4.8  GET /api/blogs
// 4.9  POST /api/blogs
// 4.10 GET /api/blogs/:id
// 4.11 PUT /api/blogs/:id
// 4.12 DELETE /api/blogs/:id
//
// 4.13 and 4.14: the blogs of one author, and the pagination.
//
// 4.21 onwards: the write routes need a valid token.
import express from 'express'

import { Blog } from '../models/blog.js'
import {
  listBlogs,
  findBlogById,
  createBlog,
  updateBlog,
  removeBlog,
} from '../utils/listHelpers.js'
import { blogsByAuthor, paginate } from '../utils/pagination.js'
import { tokenExtractor, userExtractor } from '../middleware/auth.js'

export const blogsRouter = express.Router()

blogsRouter.get('/', async (_req, res) => {
  const blogs = await listBlogs(Blog)
  res.json(blogs)
})

blogsRouter.get('/author/:author', async (req, res) => {
  const blogs = await blogsByAuthor(req.params.author)
  res.json(blogs)
})

blogsRouter.get('/paginate', async (req, res) => {
  const page = Number(req.query.page || 1)
  const perPage = Number(req.query.perPage || 10)
  const result = await paginate(page, perPage)
  res.json(result)
})

blogsRouter.get('/:id', async (req, res) => {
  const blog = await findBlogById(Blog, req.params.id)
  if (!blog) {
    res.status(404).json({ error: 'the blog does not exist' })
    return
  }
  res.json(blog)
})

blogsRouter.post('/', tokenExtractor, userExtractor, async (req, res) => {
  const { title, url, author } = req.body || {}
  if (!title || !author) {
    res.status(400).json({ error: 'the title and the author are required' })
    return
  }
  const blog = await createBlog(Blog, { title, url, author })
  res.status(201).json(blog)
})

blogsRouter.put('/:id', tokenExtractor, userExtractor, async (req, res) => {
  const { title, url } = req.body || {}
  const blog = await updateBlog(Blog, req.params.id, { title, url })
  if (!blog) {
    res.status(404).json({ error: 'the blog does not exist' })
    return
  }
  res.json(blog)
})

blogsRouter.delete('/:id', tokenExtractor, userExtractor, async (req, res) => {
  const blog = await removeBlog(Blog, req.params.id)
  if (!blog) {
    res.status(404).json({ error: 'the blog does not exist' })
    return
  }
  res.status(204).end()
})
