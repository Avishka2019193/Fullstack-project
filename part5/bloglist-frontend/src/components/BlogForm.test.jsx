import { test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

test('calls createBlog with the right details when a blog is created', async () => {
  const user = userEvent.setup()
  const createBlog = vi.fn()

  const { container } = render(<BlogForm createBlog={createBlog} />)

  await user.type(
    container.querySelector('input[name="Title"]'),
    'Testing forms'
  )
  await user.type(
    container.querySelector('input[name="Author"]'),
    'Test Author'
  )
  await user.type(
    container.querySelector('input[name="Url"]'),
    'https://example.com/forms'
  )
  await user.click(screen.getByText('create'))

  expect(createBlog).toHaveBeenCalledTimes(1)
  expect(createBlog).toHaveBeenCalledWith({
    title: 'Testing forms',
    author: 'Test Author',
    url: 'https://example.com/forms',
  })
})