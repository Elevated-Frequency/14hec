// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { renderWithRouter } from '@/test/render'
import PlanetaryTimingDetail from './PlanetaryTimingDetail'

function setup(path: string) {
  return renderWithRouter(
    <Routes>
      <Route
        path="/astrology/planetary-timing/:planet"
        element={<PlanetaryTimingDetail />}
      />
    </Routes>,
    { initialEntries: [path] },
  )
}

describe('PlanetaryTimingDetail — characterization', () => {
  it('renders the planet-aligned heading and description', async () => {
    setup('/astrology/planetary-timing/venus')

    expect(
      await screen.findByRole('heading', { level: 1, name: /venus-aligned plants/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/best harvested, prepared, or taken during venus hours/i),
    ).toBeInTheDocument()
  })

  it('lists the planet hours for today', async () => {
    setup('/astrology/planetary-timing/venus')
    await screen.findByRole('heading', { level: 1, name: /venus-aligned plants/i })

    expect(screen.getByText(/venus hours today/i)).toBeInTheDocument()
    expect(screen.getAllByText(/hour \d+ —/i).length).toBeGreaterThan(0)
  })

  it('links each aligned plant to its detail page', async () => {
    setup('/astrology/planetary-timing/venus')

    const heading = await screen.findByRole('heading', { name: /^plants$/i })
    expect(heading).toBeInTheDocument()

    const links = screen.getAllByRole('link')
    const plantLink = links.find((l) =>
      /^\/plants\/\d+$/.test(l.getAttribute('href') ?? ''),
    )
    expect(plantLink).toBeDefined()
    if (!plantLink) throw new Error('expected a plant link')
    expect(plantLink.textContent).toBeTruthy()
  })

  it('shows the optimal activities for the planet', async () => {
    setup('/astrology/planetary-timing/venus')
    await screen.findByRole('heading', { level: 1, name: /venus-aligned plants/i })

    expect(
      screen.getByRole('heading', { name: /optimal activities/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/harvesting flowers for beauty preparations/i),
    ).toBeInTheDocument()
  })

  it('shows a loading skeleton while the aligned plants load', async () => {
    setup('/astrology/planetary-timing/venus')

    expect(screen.getByRole('status', { name: /loading plants/i })).toBeInTheDocument()
    await screen.findByRole('heading', { name: /^plants$/i })
  })

  // Updated during the DSGN-001 migration: the bare "Unknown planet." string
  // became the design system's EmptyState, whose headline follows the detail
  // family's "… not found" wording and offers a back action.
  it('shows an empty state for a non-classical planet slug', async () => {
    setup('/astrology/planetary-timing/pluto')

    expect(await screen.findByText(/planet not found/i)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /back to planetary timing/i }),
    ).toBeInTheDocument()
  })
})
