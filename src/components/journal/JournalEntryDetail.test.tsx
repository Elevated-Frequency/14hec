// @vitest-environment jsdom
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import JournalEntryDetail from './JournalEntryDetail'

function renderEntry(id: number) {
  return renderWithRouter(
    <Routes>
      <Route path="/journal" element={<h1>Journal List Stub</h1>} />
      <Route path="/journal/:id" element={<JournalEntryDetail />} />
    </Routes>,
    { initialEntries: [`/journal/${id}`] },
  )
}

async function seedEntry() {
  const created = await api.createJournalEntry({
    title: 'Sitting with Mugwort',
    content: 'Tonight the moon was bright.\n\nDreams came easily.',
    plant_id: null,
    prompt_id: null,
    mood: 'reflective',
    season: 'summer',
  })
  const entry = await api.getJournalEntryById(created.id)
  if (!entry) throw new Error('Seeded journal entry did not round-trip')
  return entry
}

describe('JournalEntryDetail — view mode', () => {
  it('renders the entry title, content, mood, and season', async () => {
    const entry = await seedEntry()
    renderEntry(entry.id)

    expect(await screen.findByText('Sitting with Mugwort')).toBeInTheDocument()
    expect(screen.getByText(/Tonight the moon was bright/)).toBeInTheDocument()
    expect(screen.getByText(/reflective/)).toBeInTheDocument()
    expect(screen.getByText(/summer/)).toBeInTheDocument()
  })

  it('offers a way back to the journal list', async () => {
    const entry = await seedEntry()
    renderEntry(entry.id)

    await screen.findByText('Sitting with Mugwort')
    expect(
      screen.getByRole('button', { name: /back to journal/i }),
    ).toBeInTheDocument()
  })

  it('switches to the edit form when Edit Entry is clicked', async () => {
    const user = userEvent.setup()
    const entry = await seedEntry()
    renderEntry(entry.id)

    await user.click(await screen.findByRole('button', { name: 'Edit Entry' }))
    expect(
      await screen.findByRole('button', { name: 'Update Entry' }),
    ).toBeInTheDocument()
    expect(screen.getByDisplayValue('Sitting with Mugwort')).toBeInTheDocument()
  })

  it('deletes only after confirmation, then returns to the list', async () => {
    const user = userEvent.setup()
    const entry = await seedEntry()
    renderEntry(entry.id)

    await user.click(await screen.findByRole('button', { name: 'Delete' }))
    expect(screen.getByText('Are you sure?')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Yes, delete' }))
    expect(
      await screen.findByRole('heading', { name: 'Journal List Stub' }),
    ).toBeInTheDocument()
    expect(await api.getJournalEntryById(entry.id)).toBeNull()
  })

  it('shows an empty state for an entry that does not exist', async () => {
    renderEntry(999999)

    expect(await screen.findByText('Entry not found')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /back to journal/i }),
    ).toBeInTheDocument()
  })
})
