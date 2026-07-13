// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { IDLE, LOADING, MISSING, failed, loaded } from '../utils/resource'
import EmptyState from './EmptyState'
import ResourceBoundary from './ResourceBoundary'

describe('ResourceBoundary — declares the render for every leg of a Resource', () => {
  it('renders the loading node while the query is in flight', () => {
    render(
      <ResourceBoundary resource={LOADING} loading={<p>loading skeleton</p>}>
        {() => <p>content</p>}
      </ResourceBoundary>,
    )
    expect(screen.getByText('loading skeleton')).toBeInTheDocument()
    expect(screen.queryByText('content')).not.toBeInTheDocument()
  })

  it('hands the loaded data to children', () => {
    render(
      <ResourceBoundary resource={loaded({ common_name: 'Yarrow' })} loading={<p>loading</p>}>
        {(plant) => <h1>{plant.common_name}</h1>}
      </ResourceBoundary>,
    )
    expect(screen.getByRole('heading', { name: 'Yarrow' })).toBeInTheDocument()
  })

  it('renders the missing node when the query found nothing', () => {
    render(
      <ResourceBoundary
        resource={MISSING}
        loading={<p>loading</p>}
        missing={<EmptyState headline="Plant not found" />}
      >
        {() => <p>content</p>}
      </ResourceBoundary>,
    )
    expect(screen.getByText('Plant not found')).toBeInTheDocument()
  })

  it('renders the idle node before a submit surface has run its first query', () => {
    render(
      <ResourceBoundary
        resource={IDLE}
        loading={<p>loading</p>}
        idle={<EmptyState headline="Choose your placements" />}
      >
        {() => <p>content</p>}
      </ResourceBoundary>,
    )
    expect(screen.getByText('Choose your placements')).toBeInTheDocument()
  })

  it('renders an alert with a working retry when the query rejected', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    renderWithRouter(
      <ResourceBoundary resource={failed(new Error('boom'))} loading={<p>loading</p>} onRetry={onRetry}>
        {() => <p>content</p>}
      </ResourceBoundary>,
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
