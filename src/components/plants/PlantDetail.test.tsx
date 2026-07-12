// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { Routes, Route } from 'react-router-dom'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import type { PlantDetail as PlantDetailType } from '@/types'
import PlantDetail from './PlantDetail'

// Plant 1 is Mugwort in the seed data — it exercises every section:
// parts, astrology, ailment associations, compounds, contraindications,
// and safety notes.
const PLANT_ID = 1

function AilmentStub() {
  return <h1>Ailment Stub</h1>
}

function PlantListStub() {
  return <h1>Plant List Stub</h1>
}

async function loadPlant(id: number): Promise<PlantDetailType> {
  const plant = await api.getPlantById(id)
  expect(plant).not.toBeNull()
  if (!plant) throw new Error(`Plant ${id} missing from seed data`)
  return plant
}

function renderDetail(initialEntry: string) {
  return renderWithRouter(
    <Routes>
      <Route path="/plants" element={<PlantListStub />} />
      <Route path="/plants/:id" element={<PlantDetail />} />
      <Route path="/ailments/:id" element={<AilmentStub />} />
    </Routes>,
    { initialEntries: [initialEntry] },
  )
}

describe('PlantDetail', () => {
  it('renders the common name as the page heading with latin name and family', async () => {
    const plant = await loadPlant(PLANT_ID)
    renderDetail(`/plants/${PLANT_ID}`)

    expect(
      await screen.findByRole('heading', { level: 1, name: plant.common_name }),
    ).toBeInTheDocument()
    expect(screen.getByText(plant.latin_name)).toBeInTheDocument()
    expect(screen.getByText(plant.family)).toBeInTheDocument()
  })

  it('renders the category badge', async () => {
    const plant = await loadPlant(PLANT_ID)
    renderDetail(`/plants/${PLANT_ID}`)

    await screen.findByRole('heading', { level: 1, name: plant.common_name })
    expect(screen.getAllByText(plant.category).length).toBeGreaterThan(0)
  })

  it('renders the energetic quality line', async () => {
    const plant = await loadPlant(PLANT_ID)
    renderDetail(`/plants/${PLANT_ID}`)

    expect(await screen.findByText(plant.energetic_quality)).toBeInTheDocument()
  })

  it('renders the key section headings', async () => {
    renderDetail(`/plants/${PLANT_ID}`)

    expect(
      await screen.findByRole('heading', { name: 'Plant Parts' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Astrology' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Ailments & Preparations' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Active Compounds' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Contraindications' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Safety Notes' })).toBeInTheDocument()
  })

  it('renders the evidence level for an ailment association', async () => {
    const plant = await loadPlant(PLANT_ID)
    const assoc = plant.ailmentAssociations[0]
    expect(assoc).toBeDefined()
    if (!assoc) throw new Error('Seed plant has no ailment associations')
    renderDetail(`/plants/${PLANT_ID}`)

    await screen.findByRole('heading', { name: 'Ailments & Preparations' })
    expect(screen.getAllByText(assoc.evidence_level).length).toBeGreaterThan(0)
  })

  it('links each ailment row to its ailment and navigates on click', async () => {
    const user = userEvent.setup()
    const plant = await loadPlant(PLANT_ID)
    const assoc = plant.ailmentAssociations[0]
    expect(assoc).toBeDefined()
    if (!assoc) throw new Error('Seed plant has no ailment associations')
    renderDetail(`/plants/${PLANT_ID}`)

    // The row renders as a real link (desktop table + mobile card).
    const links = await screen.findAllByRole('link', {
      name: assoc.ailment_name,
    })
    const link = links[0]
    if (!link) throw new Error('No link found for the ailment name')
    expect(link).toHaveAttribute('href', `/ailments/${assoc.ailment_id}`)
    await user.click(link)

    expect(
      await screen.findByRole('heading', { name: 'Ailment Stub' }),
    ).toBeInTheDocument()
  })

  it('links each contraindication row to its ailment and shows severity', async () => {
    const user = userEvent.setup()
    const plant = await loadPlant(PLANT_ID)
    const ci = plant.contraindications[0]
    expect(ci).toBeDefined()
    if (!ci) throw new Error('Seed plant has no contraindications')
    renderDetail(`/plants/${PLANT_ID}`)

    await screen.findByRole('heading', { name: 'Contraindications' })
    expect(screen.getAllByText(ci.severity).length).toBeGreaterThan(0)

    // The row renders as a real link (desktop table + mobile card).
    const links = screen.getAllByRole('link', { name: ci.ailment_name })
    const link = links[0]
    if (!link) throw new Error('No link found for the contraindication name')
    expect(link).toHaveAttribute('href', `/ailments/${ci.ailment_id}`)
    await user.click(link)

    expect(
      await screen.findByRole('heading', { name: 'Ailment Stub' }),
    ).toBeInTheDocument()
  })

  it('offers Save to collection in the header and opens the dropdown', async () => {
    const user = userEvent.setup()
    renderDetail(`/plants/${PLANT_ID}`)

    const save = await screen.findByRole('button', { name: /saved?/i })
    await user.click(save)

    expect(await screen.findByText('Add to Collection')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /manage collections/i }),
    ).toBeInTheDocument()
  })
})

describe('PlantDetail — plant not found', () => {
  it('shows an empty state with a way back to the plant list', async () => {
    renderDetail('/plants/999999')

    expect(await screen.findByText('Plant not found')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /back to plants/i }),
    ).toBeInTheDocument()
  })
})

describe('PlantDetail — query failure', () => {
  // The in-memory api cannot fail on its own, so the rejection is
  // simulated at the api boundary (ticket ARCH-001's observable outcome:
  // a failed detail query must surface a retry, never a permanent
  // skeleton).
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows a retry-capable error state, and retry recovers', async () => {
    const user = userEvent.setup()
    const plant = await loadPlant(PLANT_ID)
    vi.spyOn(api, 'getPlantById').mockRejectedValueOnce(new Error('simulated api failure'))
    renderDetail(`/plants/${PLANT_ID}`)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Something went wrong')

    // The second call goes through to the real in-memory api.
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: plant.common_name }),
    ).toBeInTheDocument()
  })
})
