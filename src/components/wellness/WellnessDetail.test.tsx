// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Routes, Route } from 'react-router-dom'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import WellnessDetail from './WellnessDetail'

// Characterization against real seed data. Wellness goal 1 is Promote
// Hair Growth: Hair Growth & Scalp Health category, a desired outcome,
// evidence summary, lifestyle notes, and 3 plant allies (He Shou Wu,
// traditional evidence).
function setup(initialEntries: string[] = ['/wellness/1']) {
  return renderWithRouter(
    <Routes>
      <Route path="/wellness/:id" element={<WellnessDetail />} />
      <Route path="/plants/:id" element={<h1>Plant detail stub</h1>} />
    </Routes>,
    { initialEntries },
  )
}

describe('WellnessDetail — /wellness/1 (Promote Hair Growth)', () => {
  it('renders the goal name as the page heading with its category and desired outcome', async () => {
    setup()
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Promote Hair Growth' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/hair growth & scalp health/i)).toBeInTheDocument()
    expect(screen.getByText('Desired Outcome')).toBeInTheDocument()
    expect(
      screen.getByText(/thicker, fuller hair with reduced thinning and shedding/i),
    ).toBeInTheDocument()
  })

  it('renders Evidence Summary and Lifestyle Notes sections', async () => {
    setup()
    expect(
      await screen.findByRole('heading', { name: /evidence summary/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /lifestyle notes/i }),
    ).toBeInTheDocument()
  })

  it('renders the Plant Allies section with a count, latin name, and evidence badge', async () => {
    setup()
    expect(
      await screen.findByRole('heading', { name: /plant allies/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/3 plants/)).toBeInTheDocument()
    expect(screen.getByText('He Shou Wu')).toBeInTheDocument()
    expect(screen.getByText('Fallopia multiflora')).toBeInTheDocument()
    expect(screen.getAllByText('traditional').length).toBeGreaterThan(0)
  })

  it('links each plant ally to its detail page and navigates on click', async () => {
    const user = userEvent.setup()
    setup()
    const link = await screen.findByRole('link', { name: /he shou wu/i })
    expect(link).toHaveAttribute('href', '/plants/97')
    await user.click(link)
    expect(
      await screen.findByRole('heading', { name: /plant detail stub/i }),
    ).toBeInTheDocument()
  })

  it('shows a not-found message for an id with no wellness goal', async () => {
    setup(['/wellness/99999'])
    expect(await screen.findByText(/wellness goal not found/i)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /back to wellness goals/i }),
    ).toBeInTheDocument()
  })
})
