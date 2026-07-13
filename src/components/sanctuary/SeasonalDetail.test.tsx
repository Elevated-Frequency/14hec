// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes, useLocation } from 'react-router-dom'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import SeasonalDetail from './SeasonalDetail'
import { getSeasonBySlug } from './seasons'

function LocationProbe() {
  const location = useLocation()
  return (
    <div data-testid="location-probe">{`${location.pathname}${location.search}`}</div>
  )
}

function renderSeasonRoute(initialEntry: string) {
  return renderWithRouter(
    <>
      <LocationProbe />
      <Routes>
        <Route path="/seasonal" element={<div>Seasonal index</div>} />
        <Route path="/seasonal/:season" element={<SeasonalDetail />} />
        <Route path="/plants/:id" element={<div>Plant detail</div>} />
        <Route path="/preparations" element={<div>Preparations</div>} />
      </Routes>
    </>,
    { initialEntries: [initialEntry] },
  )
}

function probe() {
  return screen.getByTestId('location-probe').textContent ?? ''
}

function autumnSeason() {
  const season = getSeasonBySlug('autumn')
  if (!season) throw new Error('expected the autumn season in SEASONS')
  return season
}

describe('SeasonalDetail', () => {
  it('renders the season header with title, element, and months', async () => {
    const season = autumnSeason()
    renderSeasonRoute('/seasonal/autumn')

    expect(
      await screen.findByRole('heading', { level: 2, name: season.name }),
    ).toBeInTheDocument()
    expect(screen.getByText(season.element)).toBeInTheDocument()
    // Months appear on the desktop picker tile and in the header.
    expect(screen.getAllByText(season.months).length).toBeGreaterThan(0)
    expect(screen.getByText(season.description)).toBeInTheDocument()
  })

  it('renders the active signs and body focus facts', async () => {
    const season = autumnSeason()
    renderSeasonRoute('/seasonal/autumn')

    expect(await screen.findByText(/active signs/i)).toBeInTheDocument()
    expect(screen.getByText(/body focus/i)).toBeInTheDocument()
    expect(screen.getByText(season.bodyFocus)).toBeInTheDocument()
    for (const sign of season.signs) {
      expect(await screen.findByText(new RegExp(sign))).toBeInTheDocument()
    }
  })

  it('renders the season theme pills', async () => {
    const season = autumnSeason()
    renderSeasonRoute('/seasonal/autumn')

    for (const theme of season.themes) {
      expect(await screen.findByText(theme)).toBeInTheDocument()
    }
  })

  it('renders the plants, preparations, and activities section headings', async () => {
    renderSeasonRoute('/seasonal/autumn')

    expect(
      await screen.findByRole('heading', { name: /autumn plants/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /recommended preparations/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /seasonal activities/i }),
    ).toBeInTheDocument()
  })

  it('lists the seasonal plants and navigates to the plant detail on click', async () => {
    const season = autumnSeason()
    const plants = await api.getPlants()
    const linked = season.plantFocus
      .map((name) => plants.find((p) => p.common_name === name))
      .find((p) => p !== undefined)
    if (!linked) throw new Error('expected an autumn focus plant in the seed data')

    const user = userEvent.setup()
    renderSeasonRoute('/seasonal/autumn')

    // Cataloged focus plants are links to the plant detail route
    // (previously buttons with an onClick navigate).
    const plantLink = await screen.findByRole('link', {
      name: new RegExp(linked.common_name),
    })
    expect(plantLink).toHaveAttribute('href', `/plants/${linked.id}`)
    expect(await screen.findByText(linked.latin_name)).toBeInTheDocument()
    await user.click(plantLink)

    await waitFor(() => {
      expect(probe()).toBe(`/plants/${linked.id}`)
    })
  })

  it('navigates to the preparation matrix from a preparation pill', async () => {
    const season = autumnSeason()
    const [firstPrep] = season.preparationFocus
    if (!firstPrep) throw new Error('expected a preparation focus for autumn')

    const user = userEvent.setup()
    renderSeasonRoute('/seasonal/autumn')

    const pill = await screen.findByText(firstPrep)
    await user.click(pill)

    await waitFor(() => {
      expect(probe()).toBe('/preparations')
    })
  })

  it('renders the seasonal activities', async () => {
    const season = autumnSeason()
    renderSeasonRoute('/seasonal/autumn')

    for (const activity of season.activities) {
      expect(await screen.findByText(activity)).toBeInTheDocument()
    }
  })

  it('redirects to /seasonal for an unknown season', async () => {
    renderSeasonRoute('/seasonal/not-a-season')

    await waitFor(() => {
      expect(probe()).toBe('/seasonal')
    })
    expect(screen.getByText('Seasonal index')).toBeInTheDocument()
  })
})
