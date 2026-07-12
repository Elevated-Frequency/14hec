// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Routes, Route } from 'react-router-dom'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import type { Plant, PlanetData } from '@/types'
import PlanetsView, { PlanetDetailView } from './PlanetsView'

// Mercury exercises the whole detail pane: symbol header, associated
// signs, both fact tiles, a description, and associated plants.
const PLANET_SLUG = 'mercury'

function PlantStub() {
  return <h1>Plant Stub</h1>
}

async function loadPlanet(slugName: string): Promise<PlanetData & { plants?: Plant[] }> {
  const planets = await api.getPlanets()
  const summary = planets.find((p) => p.name.toLowerCase() === slugName)
  expect(summary).toBeDefined()
  if (!summary) throw new Error(`Planet ${slugName} missing from seed data`)
  const planet = await api.getPlanetById(summary.id)
  expect(planet).not.toBeNull()
  if (!planet) throw new Error(`Planet ${summary.id} missing from seed data`)
  return planet
}

// Mirrors the nested route structure from App.tsx: PlanetsView owns
// /astrology/planets and renders PlanetDetailView through its outlet.
function renderPlanets(initialEntry: string) {
  return renderWithRouter(
    <Routes>
      <Route path="/astrology/planets" element={<PlanetsView />}>
        <Route path=":slug" element={<PlanetDetailView />} />
      </Route>
      <Route path="/plants/:id" element={<PlantStub />} />
    </Routes>,
    { initialEntries: [initialEntry] },
  )
}

describe('PlanetDetailView', () => {
  it('renders the planet name as the pane heading with its symbol and signs', async () => {
    const planet = await loadPlanet(PLANET_SLUG)
    renderPlanets(`/astrology/planets/${PLANET_SLUG}`)

    expect(
      await screen.findByRole('heading', { level: 2, name: planet.name }),
    ).toBeInTheDocument()
    // The symbol and associated signs also appear in the list pane's rows,
    // so allow multiple matches.
    expect(screen.getAllByText(planet.symbol).length).toBeGreaterThan(0)
    expect(screen.getAllByText(planet.associated_signs).length).toBeGreaterThan(0)
  })

  it('renders the fact tiles with their terms and values', async () => {
    const planet = await loadPlanet(PLANET_SLUG)
    renderPlanets(`/astrology/planets/${PLANET_SLUG}`)

    await screen.findByRole('heading', { level: 2, name: planet.name })
    expect(screen.getByText('Body Systems')).toBeInTheDocument()
    expect(screen.getByText(planet.body_systems)).toBeInTheDocument()
    expect(screen.getByText('Energetic Quality')).toBeInTheDocument()
    expect(screen.getByText(planet.energetic_quality)).toBeInTheDocument()
  })

  it('renders the description', async () => {
    const planet = await loadPlanet(PLANET_SLUG)
    renderPlanets(`/astrology/planets/${PLANET_SLUG}`)

    expect(await screen.findByText(planet.description)).toBeInTheDocument()
  })

  it('lists associated plants with latin names and navigates to the plant', async () => {
    const user = userEvent.setup()
    const planet = await loadPlanet(PLANET_SLUG)
    const plant = planet.plants?.[0]
    expect(plant).toBeDefined()
    if (!plant) throw new Error('Seed planet has no associated plants')
    renderPlanets(`/astrology/planets/${PLANET_SLUG}`)

    await screen.findByText('Associated Plants')
    expect(screen.getByText(plant.latin_name)).toBeInTheDocument()

    // Assertion updated with the migration: the row was a <button> that
    // called navigate(); DetailLinkList.Item renders a real <a href>, so
    // the more semantic role (link, with an inspectable href) applies.
    const row = screen.getByRole('link', {
      name: new RegExp(plant.common_name),
    })
    expect(row).toHaveAttribute('href', `/plants/${plant.id}`)
    await user.click(row)

    expect(
      await screen.findByRole('heading', { name: 'Plant Stub' }),
    ).toBeInTheDocument()
  })
})

describe('PlanetDetailView — planet not found', () => {
  it('shows a not-found message for an unknown slug', async () => {
    renderPlanets('/astrology/planets/vulcan')

    expect(await screen.findByText(/not found/i)).toBeInTheDocument()
  })
})
