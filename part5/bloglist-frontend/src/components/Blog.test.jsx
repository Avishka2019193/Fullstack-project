import { test, expect, describe, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

const blog = {
  id: '1',
  title: 'React patterns',
  author: 'Michael Chan',
  url: 'https://reactpatterns.com/',
  likes: 7,
  user: { username: 'root', name: 'Superuser' },
}

const creator = { username: 'root', name: 'Superuser' }
const otherUser = { username: 'other', name: 'Other User' }

const renderBlog = (loggedInUser, likeBlog = () => {}, deleteBlog = () => {}) =>
  render(
    <Blog
      blog={blog}
      user={loggedInUser}
      likeBlog={likeBlog}
      deleteBlog={deleteBlog}
    />
  )

describe('when the user is not logged in', () => {
  test('shows the blog information and likes, but no buttons', () => {
    renderBlog(null)

    expect(screen.getByRole('heading')).toHaveTextContent('React patterns')
    expect(screen.getByText('by Michael Chan')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: blog.url })).toBeInTheDocument()
    expect(screen.getByText('7 likes')).toBeInTheDocument()
    expect(screen.getByText('Added by Superuser')).toBeInTheDocument()

    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('when the user is logged in but did not add the blog', () => {
  test('shows only the like button', () => {
    renderBlog(otherUser)

    expect(screen.getByRole('button', { name: 'like' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  test('calls the like handler twice when like is clicked twice', async () => {
    const user = userEvent.setup()
    const mockLikeHandler = vi.fn()
    renderBlog(otherUser, mockLikeHandler)

    const likeButton = screen.getByRole('button', { name: 'like' })
    await user.click(likeButton)
    await user.click(likeButton)

    expect(mockLikeHandler).toHaveBeenCalledTimes(2)
  })
})

describe('when the user added the blog', () => {
  test('shows both the like and the remove buttons', () => {
    renderBlog(creator)

    expect(screen.getByRole('button', { name: 'like' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'remove' })).toBeInTheDocument()
  })

  test('calls the delete handler with the blog when remove is clicked', async () => {
    const user = userEvent.setup()
    const mockDeleteHandler = vi.fn()
    renderBlog(creator, () => {}, mockDeleteHandler)

    await user.click(screen.getByRole('button', { name: 'remove' }))

    expect(mockDeleteHandler).toHaveBeenCalledTimes(1)
    expect(mockDeleteHandler).toHaveBeenCalledWith(blog)
  })
})