// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import EmptyState from './EmptyState'

describe('EmptyState — icon + headline + body + optional action', () => {
  it('renders the headline', () => {
    render(<EmptyState headline="Plant not found" />)
    expect(screen.getByText('Plant not found')).toBeInTheDocument()
  })

  it('renders body copy under the headline', () => {
    render(
      <EmptyState headline="No matching plants">
        Try broadening your selection.
      </EmptyState>,
    )
    expect(screen.getByText('Try broadening your selection.')).toBeInTheDocument()
  })

  it('hides the decorative icon from assistive tech', () => {
    const { container } = render(<EmptyState icon="✦" headline="Awaiting your chart" />)
    const icon = container.querySelector('[aria-hidden="true"]')
    if (!icon) throw new Error('expected an aria-hidden icon element')
    expect(icon.textContent).toContain('✦')
  })

  it('renders an optional action', () => {
    render(
      <EmptyState headline="No collections yet" action={<button>Create one</button>} />,
    )
    expect(screen.getByRole('button', { name: 'Create one' })).toBeInTheDocument()
  })
})
