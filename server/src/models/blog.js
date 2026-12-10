// 4.13: a blog has an author, a title and a url.
//
// 4.14: the likes are stored as an array of the users who liked the blog.
import mongoose from 'mongoose'

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  url: { type: String, required: false },
  likes: { type: [String], default: [] },
})

blogSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString()
    delete ret._id
    delete ret.__v
    return ret
  },
})

export const Blog = mongoose.model('Blog', blogSchema)
