// 4.13 and 4.14: the blogs, grouped by author.
const BlogList = ({ blogs }) => {
  if (blogs.length === 0) {
    return <p className="muted">No blogs yet.</p>
  }

  const byAuthor = blogs.reduce((acc, blog) => {
    acc[blog.author] = acc[blog.author] || []
    acc[blog.author].push(blog)
    return acc
  }, {})

  return (
    <div className="stack">
      {Object.entries(byAuthor).map(([author, authorBlogs]) => (
        <section className="card" key={author}>
          <h2>{author}</h2>
          <div className="list">
            {authorBlogs.map((blog) => (
              <div className="row" key={blog.id}>
                <span className="row-label">{blog.title}</span>
                <span className="row-value">{blog.url}</span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export default BlogList
