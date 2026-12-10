// 4.13 and 4.14: the list of the blogs of one author, and the pagination.
import { Blog } from '../models/blog.js'

export const blogsByAuthor = async (author) => Blog.find({ author }).exec()

export const paginate = async (page = 1, perPage = 10) => {
  const total = await Blog.countDocuments({})
  const blogs = await Blog.find({})
    .skip((page - 1) * perPage)
    .limit(perPage)
    .exec()
  return { blogs, total }
}
