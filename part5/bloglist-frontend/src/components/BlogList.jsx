import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'

const BlogList = ({ blogs }) => {
  return (
    <ul>
      {blogs.map((blog) => (
        <li key={blog.id}>
          <Link to={`/blogs/${blog.id}`}>
            {blog.title} {blog.author}
          </Link>
        </li>
      ))}
    </ul>
  )
}

BlogList.propTypes = {
  blogs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string,
      author: PropTypes.string,
    })
  ).isRequired,
}

export default BlogList