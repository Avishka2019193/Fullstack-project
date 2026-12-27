import PropTypes from 'prop-types'
import { Paper, Typography, Button, Link, Stack } from '@mui/material'

const Blog = ({ blog, likeBlog, deleteBlog, user }) => {
  if (!blog) {
    return null
  }

  const isOwner = Boolean(user) && blog.user?.username === user.username

  return (
    <Paper elevation={3} sx={{ p: 3, maxWidth: 600 }}>
      <Typography variant="h5" component="h2">
        {blog.title}
      </Typography>
      <Typography color="text.secondary" gutterBottom>
        by {blog.author}
      </Typography>
      <Link href={blog.url}>{blog.url}</Link>
      <Typography sx={{ mt: 1 }}>Added by {blog.user?.name}</Typography>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2 }}>
        <Typography>{blog.likes} likes</Typography>
        {user && (
          <Button
            variant="outlined"
            size="small"
            onClick={() => likeBlog(blog)}
          >
            like
          </Button>
        )}
        {isOwner && (
          <Button
            variant="outlined"
            size="small"
            color="error"
            onClick={() => deleteBlog(blog)}
          >
            remove
          </Button>
        )}
      </Stack>
    </Paper>
  )
}

Blog.propTypes = {
  blog: PropTypes.shape({
    id: PropTypes.string,
    title: PropTypes.string,
    author: PropTypes.string,
    url: PropTypes.string,
    likes: PropTypes.number,
    user: PropTypes.shape({
      username: PropTypes.string,
      name: PropTypes.string,
    }),
  }),
  likeBlog: PropTypes.func.isRequired,
  deleteBlog: PropTypes.func.isRequired,
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
  }),
}

export default Blog