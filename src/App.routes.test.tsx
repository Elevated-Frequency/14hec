// @vitest-environment jsdom
import { screen } from '@testing-library/react'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import App from './App'

/**
 * Route smoke test — every canonical URL renders its view inside the
 * full App route tree. This is the safety net for restructuring
 * App.tsx: paths are the PWA's shareable contract and must not change.
 */

function renderApp(url: string) {
  return renderWithRouter(<App />, { initialEntries: [url] })
}

beforeEach(() => {
  localStorage.setItem('14hec-disclaimer-accepted', 'true')
})

describe('App route tree — every canonical URL renders its view', () => {
  it('/ renders the dashboard', async () => {
    renderApp('/')
    expect(await screen.findByText('Sanctuary Domains')).toBeInTheDocument()
  })

  it('/plants renders the plant catalog', async () => {
    renderApp('/plants')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Plants' }),
    ).toBeInTheDocument()
  })

  it('/plants/:id renders the plant detail', async () => {
    const plant = await api.getPlantById(1)
    if (!plant) throw new Error('Plant 1 missing from seed data')
    renderApp('/plants/1')
    expect(
      await screen.findByRole('heading', { level: 1, name: plant.common_name }),
    ).toBeInTheDocument()
  })

  it('/ailments/:id renders the ailment detail', async () => {
    const ailment = await api.getAilmentById(1)
    if (!ailment) throw new Error('Ailment 1 missing from seed data')
    renderApp('/ailments/1')
    expect(await screen.findByText(ailment.name)).toBeInTheDocument()
  })

  it('/body-systems/:id renders the body system detail', async () => {
    const system = await api.getBodySystemById(1)
    if (!system) throw new Error('Body system 1 missing from seed data')
    renderApp('/body-systems/1')
    expect(await screen.findByText(system.name)).toBeInTheDocument()
  })

  it('/wellness/:id renders the wellness goal detail', async () => {
    const goal = await api.getWellnessGoalById(1)
    if (!goal) throw new Error('Wellness goal 1 missing from seed data')
    renderApp('/wellness/1')
    expect(await screen.findByText(goal.name)).toBeInTheDocument()
  })

  it('/preparations/:id renders the preparation detail', async () => {
    const prep = await api.getPreparationById(1)
    if (!prep) throw new Error('Preparation 1 missing from seed data')
    renderApp('/preparations/1')
    expect(
      await screen.findByRole('heading', { name: prep.name }),
    ).toBeInTheDocument()
  })

  it('/journal/new renders the new-entry form', async () => {
    renderApp('/journal/new')
    expect(await screen.findByText('New Journal Entry')).toBeInTheDocument()
  })

  it('/collections/new renders the new-collection form', async () => {
    renderApp('/collections/new')
    expect(await screen.findByText('New Collection')).toBeInTheDocument()
  })

  it('/astrology redirects to the signs list-detail', async () => {
    renderApp('/astrology')
    expect(await screen.findByText('Aries')).toBeInTheDocument()
  })

  it('/astrology/signs/:slug renders the sign detail', async () => {
    renderApp('/astrology/signs/aries')
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Aries' }),
    ).toBeInTheDocument()
  })

  it('/astrology/natal-chart renders the natal input', async () => {
    renderApp('/astrology/natal-chart')
    expect(await screen.findByText('Astro-Botanical Chart')).toBeInTheDocument()
  })

  it('/astrology/planetary-timing renders the timing view', async () => {
    renderApp('/astrology/planetary-timing')
    expect(
      await screen.findByRole('heading', { name: 'Planetary Timing' }),
    ).toBeInTheDocument()
  })

  it('/astrology/planetary-timing/:planet renders the planet timing detail', async () => {
    renderApp('/astrology/planetary-timing/sun')
    expect(await screen.findByText('Sun-Aligned Plants')).toBeInTheDocument()
  })

  it('/hmbs/:domain renders the domain detail', async () => {
    renderApp('/hmbs/heart')
    expect(
      await screen.findByRole('heading', { level: 1, name: /heart/i }),
    ).toBeInTheDocument()
  })

  it('/seasonal/:season renders the season detail', async () => {
    renderApp('/seasonal/spring')
    expect(
      await screen.findByRole('heading', { name: 'Spring' }),
    ).toBeInTheDocument()
  })

  it('/crossref renders the cross-reference engine', async () => {
    renderApp('/crossref')
    expect(await screen.findByText('Cross-Reference Engine')).toBeInTheDocument()
  })

  it('/design-system renders the catalog', async () => {
    renderApp('/design-system')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Design System' }),
    ).toBeInTheDocument()
  })

  it('an unknown path redirects to the dashboard', async () => {
    renderApp('/no-such-page')
    expect(await screen.findByText('Sanctuary Domains')).toBeInTheDocument()
  })
})
