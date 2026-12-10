// The browser side of the blog list.
//
// 4.13: the list of the blogs, grouped by author.
// 4.14: the blogs of one author.
import { useEffect, useState } from 'react'

import BlogList from './components/BlogList.jsx'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('/api/blogs')
      .then((response) => response.json())
      .then(setBlogs)
      .catch(() => setError('Could not reach the server'))
  }, [])

  return (
    <div className="stack">
      <h1>Blog List</h1>
      {error ? <p className="alert error">{error}</p> : null}
      <BlogList blogs={blogs} />
    </div>
  )
}

export default App
