// 4.13 and 4.14: the tests of the blog list component.
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App.jsx'

const blogs = [
  { id: '1', title: 'First blog', author: 'Arto', url: 'https://example.com/1' },
  { id: '2', title: 'Second blog', author: 'Arto', url: 'https://example.com/2' },
  { id: '3', title: 'Third blog', author: 'Mary', url: 'https://example.com/3' },
]

beforeEach(() => {
  globalThis.fetch = vi.fn(() => Promise.resolve({ json: () => Promise.resolve(blogs) }))
})

describe('Blog list (4.13 and 4.14)', () => {
  it('shows the blogs grouped by author', async () => {
    render(<App />)
    expect(await screen.findByText('Arto')).toBeInTheDocument()
    expect(await screen.findByText('Mary')).toBeInTheDocument()
  })

  it('shows every blog of an author', async () => {
    render(<App />)
    expect(await screen.findByText('First blog')).toBeInTheDocument()
    expect(await screen.findByText('Second blog')).toBeInTheDocument()
  })
})
