// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import ErrorState from './ErrorState'

describe('ErrorState — the failure leg of an async surface (Rules #10)', () => {
  it('renders the default headline when none is given', () => {
    render(<ErrorState />)
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })

  it('renders a custom headline and body copy', () => {
    render(<ErrorState headline="The plants could not be gathered">Check your connection and try again.</ErrorState>)
    expect(screen.getByText('The plants could not be gathered')).toBeInTheDocument()
    expect(screen.getByText('Check your connection and try again.')).toBeInTheDocument()
  })

  it('announces itself to assistive tech as an alert', () => {
    render(<ErrorState />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('offers a retry button that fires the callback', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    renderWithRouter(<ErrorState onRetry={onRetry} />)
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('renders no button when there is no retry handler', () => {
    render(<ErrorState />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('hides the decorative icon from assistive tech', () => {
    const { container } = render(<ErrorState />)
    const icon = container.querySelector('[aria-hidden="true"]')
    if (!icon) throw new Error('expected an aria-hidden icon element')
    expect(icon.textContent).toContain('⚠')
  })
})
