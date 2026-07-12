// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Routes, Route } from 'react-router-dom'
import { screen } from '@testing-library/react'
import { renderWithRouter } from '@/test/render'
import PreparationDetail from './PreparationDetail'

// Characterization against real seed data. Preparation 1 is Infusion
// (Tea): hot water solvent, moderate absorption, multi-line
// instructions, and safety notes.
function setup(initialEntries: string[] = ['/preparations/1']) {
  return renderWithRouter(
    <Routes>
      <Route path="/preparations/:id" element={<PreparationDetail />} />
    </Routes>,
    { initialEntries },
  )
}

describe('PreparationDetail — /preparations/1 (Infusion (Tea))', () => {
  it('renders the preparation name as the page heading with its absorption badge', async () => {
    setup()
    expect(
      await screen.findByRole('heading', { level: 1, name: /infusion \(tea\)/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Moderate')).toBeInTheDocument()
  })

  it('renders the attribute facts with their values', async () => {
    setup()
    expect(await screen.findByText('Solvent')).toBeInTheDocument()
    expect(screen.getByText('Hot water')).toBeInTheDocument()
    expect(screen.getByText('Best plant parts')).toBeInTheDocument()
    expect(screen.getByText('Flowers, Leaves')).toBeInTheDocument()
    expect(screen.getByText('Concentration')).toBeInTheDocument()
    expect(screen.getByText('Low-Medium')).toBeInTheDocument()
    expect(screen.getByText('Shelf life')).toBeInTheDocument()
    expect(screen.getByText('Hours')).toBeInTheDocument()
  })

  it('renders the multi-line instructions under an Instructions heading', async () => {
    setup()
    expect(
      await screen.findByRole('heading', { name: /instructions/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/rolling boil/i)).toBeInTheDocument()
    expect(screen.getByText(/strain through a fine mesh strainer/i)).toBeInTheDocument()
  })

  it('renders the safety notes as a note', async () => {
    setup()
    const note = await screen.findByRole('note')
    expect(note).toHaveTextContent(/safety notes/i)
    expect(note).toHaveTextContent(/consult a qualified herbalist/i)
  })

  it('shows a not-found message for an id with no preparation', async () => {
    setup(['/preparations/99999'])
    expect(await screen.findByText(/preparation not found/i)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /all preparations/i }),
    ).toBeInTheDocument()
  })
})
