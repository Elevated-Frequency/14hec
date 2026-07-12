// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Routes, Route } from 'react-router-dom'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import AilmentDetail from './AilmentDetail'

// Characterization against real seed data. Ailment 26 is Allergies:
// physical category, Immune system, plant recommendations (Chinese
// Skullcap, clinical evidence) and a plants-to-avoid list (Artichoke,
// high severity).
function setup(initialEntries: string[] = ['/ailments/26']) {
  return renderWithRouter(
    <Routes>
      <Route path="/ailments/:id" element={<AilmentDetail />} />
      <Route path="/plants/:id" element={<h1>Plant detail stub</h1>} />
    </Routes>,
    { initialEntries },
  )
}

describe('AilmentDetail — /ailments/26 (Allergies)', () => {
  it('renders the ailment name as the page heading with category badge and body system', async () => {
    setup()
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Allergies' }),
    ).toBeInTheDocument()
    expect(screen.getByText('physical')).toBeInTheDocument()
    expect(screen.getByText('Immune system')).toBeInTheDocument()
  })

  it('renders the Plant Recommendations section with plant name, latin name, and evidence badge', async () => {
    setup()
    expect(
      await screen.findByRole('heading', { name: /plant recommendations/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Chinese Skullcap')).toBeInTheDocument()
    expect(screen.getByText('Scutellaria baicalensis')).toBeInTheDocument()
    expect(screen.getAllByText('clinical').length).toBeGreaterThan(0)
  })

  it('links each recommended plant to its detail page and navigates on click', async () => {
    const user = userEvent.setup()
    setup()
    const link = await screen.findByRole('link', { name: /chinese skullcap/i })
    expect(link).toHaveAttribute('href', '/plants/95')
    await user.click(link)
    expect(
      await screen.findByRole('heading', { name: /plant detail stub/i }),
    ).toBeInTheDocument()
  })

  it('renders the Plants to Avoid section with severity badges', async () => {
    setup()
    expect(
      await screen.findByRole('heading', { name: /plants to avoid/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Artichoke')).toBeInTheDocument()
    expect(screen.getAllByText('high').length).toBeGreaterThan(0)
  })

  it('shows a not-found message for an id with no ailment', async () => {
    setup(['/ailments/99999'])
    expect(await screen.findByText(/ailment not found/i)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /back to ailments/i }),
    ).toBeInTheDocument()
  })
})
