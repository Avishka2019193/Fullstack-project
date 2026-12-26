import { test, expect, vi } from 'vitest'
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

const loggedInUser = { username: 'root', name: 'Superuser' }

test('renders title and author, but not url or likes by default', () => {
  const { container } = render(
    <Blog
      blog={blog}
      user={loggedInUser}
      likeBlog={() => {}}
      deleteBlog={() => {}}
    />
  )

  const summary = container.querySelector('.blog-summary')
  expect(summary).toHaveTextContent('React patterns')
  expect(summary).toHaveTextContent('Michael Chan')

  expect(container.querySelector('.blog-details')).toBeNull()
  expect(screen.queryByText(blog.url)).toBeNull()
  expect(screen.queryByText(/likes/)).toBeNull()
})

test('shows url and likes after the view button is clicked', async () => {
  const user = userEvent.setup()
  const { container } = render(
    <Blog
      blog={blog}
      user={loggedInUser}
      likeBlog={() => {}}
      deleteBlog={() => {}}
    />
  )

  await user.click(screen.getByText('view'))

  const details = container.querySelector('.blog-details')
  expect(details).toHaveTextContent(blog.url)
  expect(details).toHaveTextContent(`likes ${blog.likes}`)
})

test('calls the like handler twice when like is clicked twice', async () => {
  const user = userEvent.setup()
  const mockLikeHandler = vi.fn()
  render(
    <Blog
      blog={blog}
      user={loggedInUser}
      likeBlog={mockLikeHandler}
      deleteBlog={() => {}}
    />
  )

  await user.click(screen.getByText('view'))

  const likeButton = screen.getByText('like')
  await user.click(likeButton)
  await user.click(likeButton)

  expect(mockLikeHandler).toHaveBeenCalledTimes(2)
})