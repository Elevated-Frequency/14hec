// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes, useLocation } from 'react-router-dom'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import BodySystemsDetail from './BodySystemsDetail'

function LocationProbe() {
  const location = useLocation()
  return (
    <div data-testid="location-probe">{`${location.pathname}${location.search}`}</div>
  )
}

async function heartId(): Promise<number> {
  const systems = await api.getBodySystems()
  const heart = systems.find((s) => s.name === 'Heart')
  if (!heart) throw new Error('expected the Heart body system in seed data')
  return heart.id
}

function setup(path: string) {
  return renderWithRouter(
    <>
      <LocationProbe />
      <Routes>
        <Route path="/body-systems/:id" element={<BodySystemsDetail />} />
        <Route path="/ailments/:id" element={<h1>Ailment Stub</h1>} />
      </Routes>
    </>,
    { initialEntries: [path] },
  )
}

describe('BodySystemsDetail — characterization', () => {
  it('renders the body system name as the page heading with its category badge', async () => {
    setup(`/body-systems/${await heartId()}`)

    expect(
      await screen.findByRole('heading', { level: 1, name: /^heart$/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('organ')).toBeInTheDocument()
    expect(screen.getByText(/muscular organ at the center/i)).toBeInTheDocument()
  })

  it('renders every populated section under an h2 heading', async () => {
    setup(`/body-systems/${await heartId()}`)
    await screen.findByRole('heading', { level: 1, name: /^heart$/i })

    for (const name of [
      /planetary & zodiac correspondences/i,
      /eastern medicine correspondences/i,
      /associated ailments/i,
      /^plant correspondences$/i,
      /^food correspondences$/i,
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument()
    }
  })

  it('shows planetary, zodiac, and eastern medicine facts', async () => {
    setup(`/body-systems/${await heartId()}`)
    await screen.findByRole('heading', { level: 1, name: /^heart$/i })

    expect(screen.getByText(/ruling planet/i)).toBeInTheDocument()
    expect(screen.getByText('Sun')).toBeInTheDocument()
    expect(screen.getByText(/zodiac sign/i)).toBeInTheDocument()
    expect(screen.getByText('Leo')).toBeInTheDocument()
    expect(screen.getByText(/tcm element/i)).toBeInTheDocument()
    expect(screen.getByText('Fire')).toBeInTheDocument()
    expect(screen.getByText(/ayurvedic dosha/i)).toBeInTheDocument()
    expect(screen.getByText('Pitta/Sadhaka Pitta')).toBeInTheDocument()
  })

  // Updated during the DSGN-001 migration: ailment entries were <button>
  // elements driving useNavigate; they are now real <a> links (DetailLinkList),
  // which is the semantic element for navigation. The navigation behavior
  // itself is unchanged.
  it('links each associated ailment to its detail page', async () => {
    const user = userEvent.setup()
    setup(`/body-systems/${await heartId()}`)
    await screen.findByRole('heading', { level: 1, name: /^heart$/i })

    const ailment = screen.getByRole('link', { name: /high blood pressure/i })
    expect(ailment.getAttribute('href')).toMatch(/^\/ailments\/\d+$/)
    await user.click(ailment)

    const probe = screen.getByTestId('location-probe')
    expect(probe.textContent).toMatch(/^\/ailments\/\d+$/)
  })

  it('shows a loading skeleton while the body system loads', async () => {
    setup(`/body-systems/${await heartId()}`)

    expect(screen.getByRole('status', { name: /loading/i })).toBeInTheDocument()
    await screen.findByRole('heading', { level: 1, name: /^heart$/i })
  })

  it('shows an empty state when the body system does not exist', async () => {
    setup('/body-systems/99999')

    expect(await screen.findByText(/body system not found/i)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /back to body systems/i }),
    ).toBeInTheDocument()
  })

  it('labels ailments with relevance and category badges', async () => {
    setup(`/body-systems/${await heartId()}`)
    await screen.findByRole('heading', { level: 1, name: /^heart$/i })

    expect(screen.getAllByText('primary').length).toBeGreaterThan(0)
    expect(screen.getAllByText('physical').length).toBeGreaterThan(0)
  })

  it('shows plant correspondences with their tradition badge', async () => {
    setup(`/body-systems/${await heartId()}`)
    await screen.findByRole('heading', { level: 1, name: /^heart$/i })

    // Heart's flower correspondence carries no plant reference in seed data.
    expect(screen.getByText('Unknown Plant')).toBeInTheDocument()
    expect(screen.getByText('Traditional Herbalism')).toBeInTheDocument()
    expect(
      screen.getByText(/hawthorn flower is the most widely used cardiac herb/i),
    ).toBeInTheDocument()
  })

  it('shows food correspondences with their tradition badges', async () => {
    setup(`/body-systems/${await heartId()}`)
    await screen.findByRole('heading', { level: 1, name: /^heart$/i })

    expect(screen.getByText('Tomato')).toBeInTheDocument()
    expect(screen.getByText('Doctrine of Signatures')).toBeInTheDocument()
    expect(screen.getByText('Pomegranate')).toBeInTheDocument()
    expect(screen.getByText('Nutritional')).toBeInTheDocument()
  })
})
