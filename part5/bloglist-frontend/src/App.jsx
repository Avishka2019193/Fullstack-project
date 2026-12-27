import { useState, useEffect, useRef } from 'react'
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useMatch,
} from 'react-router-dom'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import BlogList from './components/BlogList'
import LoginForm from './components/LoginForm'
import Navigation from './components/Navigation'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'
import { Container, Box } from '@mui/material'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    return loggedUserJSON ? JSON.parse(loggedUserJSON) : null
  })
  const [message, setMessage] = useState(null)
  const [messageType, setMessageType] = useState('success')
  const timeoutRef = useRef(null)
  const navigate = useNavigate()

  const match = useMatch('/blogs/:id')
  const blog = match ? blogs.find((b) => b.id === match.params.id) : null

  useEffect(() => {
    blogService.getAll().then((blogs) => setBlogs(blogs))
  }, [])

  useEffect(() => {
    blogService.setToken(user ? user.token : null)
  }, [user])

  const notify = (text, type = 'success') => {
    clearTimeout(timeoutRef.current)
    setMessageType(type)
    setMessage(text)
    timeoutRef.current = setTimeout(() => {
      setMessage(null)
    }, 5000)
  }

  const handleRequestError = (error, fallbackMessage) => {
    if (error.response?.status === 401) {
      window.localStorage.removeItem('loggedBlogappUser')
      setUser(null)
      navigate('/login')
      notify('session expired, please log in again', 'error')
      return
    }
    notify(error.response?.data?.error || fallbackMessage, 'error')
  }

  const handleLogin = async (username, password) => {
    let loggedUser

    try {
      loggedUser = await loginService.login({ username, password })
    } catch {
      notify('wrong username or password', 'error')
      return
    }

    window.localStorage.setItem(
      'loggedBlogappUser',
      JSON.stringify(loggedUser)
    )
    setUser(loggedUser)
    navigate('/')
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    setUser(null)
    navigate('/')
  }

  const addBlog = async (blogObject) => {
    try {
      const returnedBlog = await blogService.create(blogObject)
      setBlogs((current) => current.concat(returnedBlog))
      navigate('/')
      notify(
        `a new blog ${returnedBlog.title} by ${returnedBlog.author} added`
      )
    } catch (error) {
      handleRequestError(error, 'failed to add blog')
    }
  }

  const likeBlog = async (blog) => {
    try {
      const updatedBlog = await blogService.update(blog.id, {
        user: blog.user?.id,
        likes: blog.likes + 1,
        author: blog.author,
        title: blog.title,
        url: blog.url,
      })
      setBlogs((current) =>
        current.map((b) => (b.id === blog.id ? updatedBlog : b))
      )
    } catch (error) {
      notify(error.response?.data?.error || 'failed to like blog', 'error')
    }
  }

  const deleteBlog = async (blog) => {
    if (!window.confirm(`Remove blog ${blog.title} by ${blog.author}`)) {
      return
    }

    try {
      await blogService.remove(blog.id)
      setBlogs((current) => current.filter((b) => b.id !== blog.id))
      navigate('/')
      notify(`blog ${blog.title} removed`)
    } catch (error) {
      handleRequestError(error, 'failed to remove blog')
    }
  }

  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <Container>
      <Navigation user={user} handleLogout={handleLogout} />
      <Notification message={message} type={messageType} />

      <Box sx={{ mt: 2 }}>
        <Routes>
          <Route
            path="/"
            element={
              <div>
                <h2>blogs</h2>
                <BlogList blogs={sortedBlogs} />
              </div>
            }
          />
          <Route
            path="/blogs/:id"
            element={
              <Blog
                blog={blog}
                user={user}
                likeBlog={likeBlog}
                deleteBlog={deleteBlog}
              />
            }
          />
          <Route
            path="/create"
            element={
              user ? (
                <BlogForm createBlog={addBlog} />
              ) : (
                <Navigate replace to="/login" />
              )
            }
          />
          <Route
            path="/login"
            element={
              user ? (
                <Navigate replace to="/" />
              ) : (
                <LoginForm login={handleLogin} />
              )
            }
          />
        </Routes>
      </Box>
    </Container>
  )
}

export default App