import { useState } from 'react'
import PropTypes from 'prop-types'
import { TextField, Button, Box, Typography } from '@mui/material'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = (event) => {
    event.preventDefault()

    createBlog({ title, author, url })

    setTitle('')
    setAuthor('')
    setUrl('')
  }

  return (
    <Box>
      <Typography variant="h4" component="h2" gutterBottom>
        create new
      </Typography>
      <Box
        component="form"
        onSubmit={addBlog}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 400 }}
      >
        <TextField
          label="title"
          name="Title"
          value={title}
          onChange={({ target }) => setTitle(target.value)}
        />
        <TextField
          label="author"
          name="Author"
          value={author}
          onChange={({ target }) => setAuthor(target.value)}
        />
        <TextField
          label="url"
          name="Url"
          value={url}
          onChange={({ target }) => setUrl(target.value)}
        />
        <Button
          variant="contained"
          color="primary"
          type="submit"
          size="small"
          sx={{ alignSelf: 'flex-start' }}
        >
          create
        </Button>
      </Box>
    </Box>
  )
}

BlogForm.propTypes = {
  createBlog: PropTypes.func.isRequired,
}

export default BlogForm