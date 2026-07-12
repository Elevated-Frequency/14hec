// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes, useLocation } from 'react-router-dom'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import HMBSDomainDetail from './HMBSDomainDetail'
import { getDomainByKey } from './hmbs-domains'

function LocationProbe() {
  const location = useLocation()
  return (
    <div data-testid="location-probe">{`${location.pathname}${location.search}`}</div>
  )
}

function renderDomainRoute(initialEntry: string) {
  return renderWithRouter(
    <>
      <LocationProbe />
      <Routes>
        <Route path="/hmbs" element={<div>HMBS index</div>} />
        <Route path="/hmbs/:domain" element={<HMBSDomainDetail />} />
        <Route path="/plants/:id" element={<div>Plant detail</div>} />
        <Route path="/ailments/:id" element={<div>Ailment detail</div>} />
      </Routes>
    </>,
    { initialEntries: [initialEntry] },
  )
}

function probe() {
  return screen.getByTestId('location-probe').textContent ?? ''
}

function heartDomain() {
  const domain = getDomainByKey('heart')
  if (!domain) throw new Error('expected the heart domain in HMBS_DOMAINS')
  return domain
}

describe('HMBSDomainDetail', () => {
  it('renders the domain header with title, frequency, and body areas', async () => {
    const domain = heartDomain()
    renderDomainRoute('/hmbs/heart')

    expect(
      await screen.findByRole('heading', { level: 2, name: /the heart domain/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(domain.frequency)).toBeInTheDocument()
    expect(screen.getByText(/body areas/i)).toBeInTheDocument()
    expect(screen.getByText(domain.bodyAreas)).toBeInTheDocument()
  })

  it('renders the plants, ailments, and rituals section headings', async () => {
    renderDomainRoute('/hmbs/heart')

    expect(
      await screen.findByRole('heading', { name: /heart plants/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /heart ailments/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /sanctuary rituals/i }),
    ).toBeInTheDocument()
  })

  it('lists the domain plants and navigates to the plant detail on click', async () => {
    const plants = await api.getHMBSPlants('heart')
    const [first] = plants
    if (!first) throw new Error('expected at least one heart-domain plant')

    const user = userEvent.setup()
    renderDomainRoute('/hmbs/heart')

    // Plant tiles are links to the plant detail route (previously buttons
    // with an onClick navigate).
    const plantLink = await screen.findByRole('link', {
      name: new RegExp(first.common_name),
    })
    expect(plantLink).toHaveAttribute('href', `/plants/${first.plant_id}`)
    expect(screen.getByText(first.latin_name)).toBeInTheDocument()
    await user.click(plantLink)

    await waitFor(() => {
      expect(probe()).toBe(`/plants/${first.plant_id}`)
    })
  })

  it('shows the plant strength on each plant tile', async () => {
    const plants = await api.getHMBSPlants('heart')
    const [first] = plants
    if (!first) throw new Error('expected at least one heart-domain plant')

    renderDomainRoute('/hmbs/heart')

    await screen.findByText(first.common_name)
    // Sorted primary-first, so the first plant's tile carries a
    // "primary" strength marker.
    expect(first.strength).toBe('primary')
    expect(screen.getAllByText('primary').length).toBeGreaterThan(0)
  })

  it('filters the plant list by strength via the Core filter', async () => {
    const allPlants = await api.getHMBSPlants('heart')
    const primaryPlants = await api.getHMBSPlants('heart', 'primary')
    if (primaryPlants.length === 0) throw new Error('expected primary heart plants')
    expect(primaryPlants.length).toBeLessThan(allPlants.length)

    const user = userEvent.setup()
    renderDomainRoute('/hmbs/heart')

    // All plants shown initially.
    expect(await screen.findByText(`(${allPlants.length})`)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Core' }))

    expect(await screen.findByText(`(${primaryPlants.length})`)).toBeInTheDocument()
    const [firstPrimary] = primaryPlants
    if (!firstPrimary) throw new Error('expected a primary heart plant')
    expect(screen.getByText(firstPrimary.common_name)).toBeInTheDocument()
  })

  it('renders all four strength filter options', async () => {
    renderDomainRoute('/hmbs/heart')

    // The active filter is exposed as a toggle via aria-pressed.
    expect(await screen.findByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Core' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('button', { name: 'Supporting' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Minor' })).toBeInTheDocument()
  })

  it('renders ailment pills and navigates to the ailment detail on click', async () => {
    const domain = heartDomain()
    const ailments = await api.getAilments()
    const known = domain.supportAilments.find((name) =>
      ailments.some((a) => a.name.toLowerCase() === name.toLowerCase()),
    )
    if (!known) throw new Error('expected a heart support ailment in the seed data')
    const ailment = ailments.find(
      (a) => a.name.toLowerCase() === known.toLowerCase(),
    )
    if (!ailment) throw new Error('expected the matched ailment record')

    const user = userEvent.setup()
    renderDomainRoute('/hmbs/heart')

    // Ailment pills that resolve to a record are navigation, so they are
    // rendered as links (previously buttons with an onClick navigate).
    const pill = await screen.findByRole('link', { name: known })
    expect(pill).toHaveAttribute('href', `/ailments/${ailment.id}`)
    await user.click(pill)

    await waitFor(() => {
      expect(probe()).toBe(`/ailments/${ailment.id}`)
    })
  })

  it('renders the sanctuary rituals for the domain', async () => {
    const domain = heartDomain()
    renderDomainRoute('/hmbs/heart')

    for (const ritual of domain.rituals) {
      expect(await screen.findByText(ritual)).toBeInTheDocument()
    }
  })

  it('redirects to /hmbs for an unknown domain', async () => {
    renderDomainRoute('/hmbs/not-a-domain')

    await waitFor(() => {
      expect(probe()).toBe('/hmbs')
    })
    expect(screen.getByText('HMBS index')).toBeInTheDocument()
  })
})
