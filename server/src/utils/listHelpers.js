// 4.3 to 4.7: the helper functions of the blog list.
//
// 4.3  create a blog
// 4.4  find a blog by its id
// 4.5  update a blog
// 4.6  delete a blog
// 4.7  add a blog to the database
//
// The models are received as arguments instead of being imported here. That
// is what makes these helpers unit testable without a database (4.3 to 4.7).
export const listBlogs = async (Blog) => Blog.find({}).exec()

export const findBlogById = async (Blog, id) => Blog.findById(id).exec()

export const createBlog = async (Blog, blog) => {
  const instance = new Blog(blog)
  return instance.save()
}

export const updateBlog = async (Blog, id, blog) => {
  const instance = await Blog.findById(id).exec()
  if (!instance) return null
  instance.set(blog)
  return instance.save()
}

export const removeBlog = async (Blog, id) => {
  const instance = await Blog.findById(id).exec()
  if (!instance) return null
  await instance.deleteOne()
  return instance
}

export const addBlogToUser = async (User, user, blog) => {
  user.blogs.push(blog._id)
  await user.save()
  return user
}
