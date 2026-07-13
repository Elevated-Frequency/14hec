// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import PageLayout from './PageLayout'

describe('PageLayout — the standard page gutter, owned by the view', () => {
  it('applies the page gutter and the default width cap', () => {
    render(<PageLayout>content</PageLayout>)
    const gutter = screen.getByText('content')
    expect(gutter.className).toContain('px-4')
    expect(gutter.className).toContain('md:px-8')
    expect(gutter.className).toContain('py-6')
    expect(gutter.className).toContain('max-w-7xl')
  })

  it('caps content at the width the view declares', () => {
    render(<PageLayout width="4xl">narrow</PageLayout>)
    expect(screen.getByText('narrow').className).toContain('max-w-4xl')
    expect(screen.getByText('narrow').className).not.toContain('max-w-7xl')
  })

  it('merges extra classes (page-transition animations)', () => {
    render(<PageLayout className="animate-fade-in">animated</PageLayout>)
    expect(screen.getByText('animated').className).toContain('animate-fade-in')
  })
})
