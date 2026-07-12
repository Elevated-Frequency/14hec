// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Routes, Route } from 'react-router-dom'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import type { Plant, ZodiacSign } from '@/types'
import SignsView, { SignDetailView } from './SignsView'

// Gemini exercises every part of the detail pane: an air-element badge,
// mutable modality, a ruling planet (Mercury), power colors, and
// associated plants.
const SIGN_SLUG = 'gemini'

function PlantStub() {
  return <h1>Plant Stub</h1>
}

async function loadSign(slugName: string): Promise<ZodiacSign & { plants?: Plant[] }> {
  const signs = await api.getZodiacSigns()
  const summary = signs.find((s) => s.name.toLowerCase() === slugName)
  expect(summary).toBeDefined()
  if (!summary) throw new Error(`Sign ${slugName} missing from seed data`)
  const sign = await api.getZodiacSignById(summary.id)
  expect(sign).not.toBeNull()
  if (!sign) throw new Error(`Sign ${summary.id} missing from seed data`)
  return sign
}

// Mirrors the nested route structure from App.tsx: SignsView owns
// /astrology/signs and renders SignDetailView through its outlet.
function renderSigns(initialEntry: string) {
  return renderWithRouter(
    <Routes>
      <Route path="/astrology/signs" element={<SignsView />}>
        <Route path=":slug" element={<SignDetailView />} />
      </Route>
      <Route path="/plants/:id" element={<PlantStub />} />
    </Routes>,
    { initialEntries: [initialEntry] },
  )
}

describe('SignDetailView', () => {
  it('renders the sign name as the pane heading', async () => {
    const sign = await loadSign(SIGN_SLUG)
    renderSigns(`/astrology/signs/${SIGN_SLUG}`)

    expect(
      await screen.findByRole('heading', { level: 2, name: sign.name }),
    ).toBeInTheDocument()
  })

  it('renders element and modality badges', async () => {
    const sign = await loadSign(SIGN_SLUG)
    renderSigns(`/astrology/signs/${SIGN_SLUG}`)

    await screen.findByRole('heading', { level: 2, name: sign.name })
    // The list rows show "element · modality" as one combined string, so
    // an exact text match only hits the detail pane's badges.
    expect(screen.getByText(sign.element)).toBeInTheDocument()
    expect(screen.getByText(sign.modality)).toBeInTheDocument()
  })

  it('renders the fact tiles with their terms and values', async () => {
    const sign = await loadSign(SIGN_SLUG)
    renderSigns(`/astrology/signs/${SIGN_SLUG}`)

    await screen.findByRole('heading', { level: 2, name: sign.name })
    expect(screen.getByText('Ruling Planet')).toBeInTheDocument()
    expect(
      screen.getByText(new RegExp(sign.ruling_planet_name)),
    ).toBeInTheDocument()
    expect(screen.getByText('Date Range')).toBeInTheDocument()
    expect(
      screen.getByText(`${sign.date_range_start} to ${sign.date_range_end}`),
    ).toBeInTheDocument()
    expect(screen.getByText('Body Parts Ruled')).toBeInTheDocument()
    expect(screen.getByText(sign.body_parts_ruled)).toBeInTheDocument()
  })

  it('renders the power colors and their meaning', async () => {
    const sign = await loadSign(SIGN_SLUG)
    const color = sign.power_colors[0]
    expect(color).toBeDefined()
    if (!color) throw new Error('Seed sign has no power colors')
    renderSigns(`/astrology/signs/${SIGN_SLUG}`)

    await screen.findByRole('heading', { level: 2, name: sign.name })
    // Color names render both as header chips and inside the Power Color
    // fact tile.
    expect(screen.getAllByText(color.name).length).toBeGreaterThan(0)
    expect(screen.getByText(sign.power_color_meaning)).toBeInTheDocument()
  })

  it('renders the description', async () => {
    const sign = await loadSign(SIGN_SLUG)
    renderSigns(`/astrology/signs/${SIGN_SLUG}`)

    expect(await screen.findByText(sign.description)).toBeInTheDocument()
  })

  it('lists associated plants with latin names and navigates to the plant', async () => {
    const user = userEvent.setup()
    const sign = await loadSign(SIGN_SLUG)
    const plant = sign.plants?.[0]
    expect(plant).toBeDefined()
    if (!plant) throw new Error('Seed sign has no associated plants')
    renderSigns(`/astrology/signs/${SIGN_SLUG}`)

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

describe('SignDetailView — sign not found', () => {
  it('shows a not-found message for an unknown slug', async () => {
    renderSigns('/astrology/signs/ophiuchus')

    expect(await screen.findByText(/not found/i)).toBeInTheDocument()
  })
})
