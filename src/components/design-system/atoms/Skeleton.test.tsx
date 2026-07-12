// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import Skeleton from './Skeleton'

describe('Skeleton — loading placeholder block', () => {
  it('is hidden from assistive tech (a status wrapper announces loading)', () => {
    const { container } = render(<Skeleton className="h-8 w-32" />)
    const block = container.firstElementChild
    if (!block) throw new Error('expected a skeleton element')
    expect(block).toHaveAttribute('aria-hidden', 'true')
  })

  it('applies caller dimensions via className', () => {
    const { container } = render(<Skeleton className="h-64 w-full rounded-3xl" />)
    const block = container.firstElementChild
    if (!block) throw new Error('expected a skeleton element')
    expect(block.className).toContain('h-64')
    expect(block.className).toContain('rounded-3xl')
  })
})

describe('Skeleton.Detail — full detail-page loading shape', () => {
  it('announces itself as a loading status for assistive tech', () => {
    render(<Skeleton.Detail />)
    expect(screen.getByRole('status', { name: /loading/i })).toBeInTheDocument()
  })

  it('mirrors the detail page shape: header block plus section blocks', () => {
    const { container } = render(<Skeleton.Detail />)
    const blocks = container.querySelectorAll('[aria-hidden="true"]')
    expect(blocks.length).toBeGreaterThanOrEqual(3)
  })
})
