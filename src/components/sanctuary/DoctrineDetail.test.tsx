// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Routes, Route, Outlet } from 'react-router-dom'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import type { PlantTeachingWithPlant } from '@/types'
import DoctrineDetail from './DoctrineDetail'

async function loadTeaching(): Promise<PlantTeachingWithPlant> {
  const teachings = await api.getAllTeachings()
  const teaching = teachings[0]
  expect(teaching).toBeDefined()
  if (!teaching) throw new Error('No teachings in seed data')
  return teaching
}

// Mirrors the nested route structure from App.tsx: DoctrineDetail renders
// through /doctrine's outlet (DoctrineExplorer itself is exercised by
// DoctrineExplorer.test.tsx, so a bare outlet stands in for it here).
function renderDetail(initialEntry: string) {
  return renderWithRouter(
    <Routes>
      <Route path="/doctrine" element={<Outlet />}>
        <Route path=":plantId" element={<DoctrineDetail />} />
      </Route>
    </Routes>,
    { initialEntries: [initialEntry] },
  )
}

describe('DoctrineDetail', () => {
  it('renders the plant name as the pane heading with latin name', async () => {
    const teaching = await loadTeaching()
    renderDetail(`/doctrine/${teaching.plant_id}`)

    expect(
      await screen.findByRole('heading', { level: 2, name: teaching.common_name }),
    ).toBeInTheDocument()
    expect(screen.getByText(teaching.latin_name)).toBeInTheDocument()
  })

  it('renders the activation principle notice', async () => {
    const teaching = await loadTeaching()
    renderDetail(`/doctrine/${teaching.plant_id}`)

    expect(await screen.findByText('Activation Principle')).toBeInTheDocument()
    expect(screen.getByText(teaching.activation_principle)).toBeInTheDocument()
  })

  it('renders the four teaching-domain tabs with energetic active by default', async () => {
    const teaching = await loadTeaching()
    renderDetail(`/doctrine/${teaching.plant_id}`)

    const tablist = await screen.findByRole('tablist', {
      name: /teaching domains/i,
    })
    const tabs = within(tablist).getAllByRole('tab')
    expect(tabs).toHaveLength(4)

    expect(
      screen.getByRole('tab', { name: /energetic/i, selected: true }),
    ).toBeInTheDocument()

    const panel = screen.getByRole('tabpanel')
    expect(
      within(panel).getByText(teaching.energetic_teaching),
    ).toBeInTheDocument()
  })

  it('switching a tab updates the active panel', async () => {
    const user = userEvent.setup()
    const teaching = await loadTeaching()
    renderDetail(`/doctrine/${teaching.plant_id}`)

    const spiritualTab = await screen.findByRole('tab', { name: /spiritual/i })
    await user.click(spiritualTab)

    expect(
      await screen.findByRole('tab', { name: /spiritual/i, selected: true }),
    ).toBeInTheDocument()
    const panel = screen.getByRole('tabpanel')
    expect(
      within(panel).getByText(teaching.spiritual_teaching),
    ).toBeInTheDocument()
  })

  it('renders the all-four-teachings grid with every domain text', async () => {
    const teaching = await loadTeaching()
    renderDetail(`/doctrine/${teaching.plant_id}`)

    expect(
      await screen.findByRole('heading', { name: /all four teachings/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(teaching.mental_teaching)).toBeInTheDocument()
    expect(screen.getByText(teaching.physical_teaching)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /show mental teaching/i }),
    ).toBeInTheDocument()
  })

  it('offers a Full profile action to the plant page', async () => {
    const teaching = await loadTeaching()
    renderDetail(`/doctrine/${teaching.plant_id}`)

    expect(
      await screen.findByRole('button', { name: /full profile/i }),
    ).toBeInTheDocument()
  })
})

describe('DoctrineDetail — teaching not found', () => {
  // New behavior with the design-system migration: an unknown plantId
  // previously left the loading skeleton up forever; it now resolves to
  // an EmptyState.
  it('shows a not-found message for a plant without a teaching', async () => {
    renderDetail('/doctrine/999999')

    expect(await screen.findByText(/teaching not found/i)).toBeInTheDocument()
  })
})
