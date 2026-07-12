// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Routes, Route } from 'react-router-dom'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import type { PlantDetail as PlantDetailType } from '@/types'
import EntheogenicGuide from './EntheogenicGuide'
import EntheogenicPlantDetail from './EntheogenicPlantDetail'

// Plant 42 is Jurema in the seed data — an entheogenic plant with
// psychoactive compounds (DMT), planetary rulers, clinical evidence,
// safety notes, a doctrine of signatures, and no ethical-practice entry,
// so it exercises every section including the safety callout.
const PLANT_ID = 42

function FullProfileStub() {
  return <h1>Full Profile Stub</h1>
}

async function loadPlant(id: number): Promise<PlantDetailType> {
  const plant = await api.getPlantById(id)
  expect(plant).not.toBeNull()
  if (!plant) throw new Error(`Plant ${id} missing from seed data`)
  return plant
}

function renderGuide(initialEntry: string) {
  return renderWithRouter(
    <Routes>
      <Route path="/entheogens" element={<EntheogenicGuide />}>
        <Route path="plants/:id" element={<EntheogenicPlantDetail />} />
      </Route>
      <Route path="/plants/:id" element={<FullProfileStub />} />
    </Routes>,
    { initialEntries: [initialEntry] },
  )
}

describe('EntheogenicPlantDetail', () => {
  it('renders the common name as the pane heading with the latin name', async () => {
    const plant = await loadPlant(PLANT_ID)
    renderGuide(`/entheogens/plants/${PLANT_ID}`)

    expect(
      await screen.findByRole('heading', { level: 2, name: plant.common_name }),
    ).toBeInTheDocument()
    // The latin name also appears in the guide's list rows, so allow >1.
    expect(screen.getAllByText(plant.latin_name).length).toBeGreaterThan(0)
    expect(screen.getByText(plant.description)).toBeInTheDocument()
  })

  it('renders every section label for a fully-populated plant', async () => {
    const plant = await loadPlant(PLANT_ID)
    // Guards: the chosen seed plant must exercise every section.
    expect(plant.compounds.filter((c) => c.psychoactive).length).toBeGreaterThan(0)
    expect(plant.planetAssociations.length).toBeGreaterThan(0)
    expect(
      plant.ailmentAssociations.filter((a) => a.evidence_level === 'clinical').length,
    ).toBeGreaterThan(0)
    expect(plant.safety_notes).toBeTruthy()
    expect(plant.ethicalPractice).toBeFalsy()
    expect(plant.doctrine_of_signatures).toBeTruthy()

    renderGuide(`/entheogens/plants/${PLANT_ID}`)

    // Section labels are now real section headings (DetailSection renders
    // an <h2>-labelled <section>), so query by role instead of bare text.
    expect(
      await screen.findByRole('heading', { name: 'Psychoactive Compounds' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Celestial Governance' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Clinical Evidence' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Safety & Contraindications' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Doctrine of Signatures' }),
    ).toBeInTheDocument()
  })

  it('renders each psychoactive compound with its pharmacological action', async () => {
    const plant = await loadPlant(PLANT_ID)
    const compound = plant.compounds.filter((c) => c.psychoactive)[0]
    expect(compound).toBeDefined()
    if (!compound) throw new Error('Seed plant has no psychoactive compounds')
    renderGuide(`/entheogens/plants/${PLANT_ID}`)

    expect(await screen.findByText(compound.name)).toBeInTheDocument()
    expect(screen.getByText(compound.pharmacological_action)).toBeInTheDocument()
  })

  it('renders the governing planets', async () => {
    const plant = await loadPlant(PLANT_ID)
    const assoc = plant.planetAssociations[0]
    expect(assoc).toBeDefined()
    if (!assoc) throw new Error('Seed plant has no planet associations')
    renderGuide(`/entheogens/plants/${PLANT_ID}`)

    expect((await screen.findAllByText(assoc.planet_name)).length).toBeGreaterThan(0)
  })

  it('renders clinical-evidence ailments as links with efficacy notes', async () => {
    const plant = await loadPlant(PLANT_ID)
    const assoc = plant.ailmentAssociations.filter(
      (a) => a.evidence_level === 'clinical',
    )[0]
    expect(assoc).toBeDefined()
    if (!assoc) throw new Error('Seed plant has no clinical evidence')
    renderGuide(`/entheogens/plants/${PLANT_ID}`)

    // Each clinical-evidence entry is now a DetailLinkList item linking to
    // its ailment (matching the PlantDetail pattern), not a static tile.
    const links = await screen.findAllByRole('link', { name: new RegExp(assoc.ailment_name) })
    const link = links[0]
    if (!link) throw new Error('No link found for the clinical ailment')
    expect(link).toHaveAttribute('href', `/ailments/${assoc.ailment_id}`)
    expect(screen.getByText(assoc.efficacy_notes)).toBeInTheDocument()
  })

  it('renders the safety notes in the safety callout', async () => {
    const plant = await loadPlant(PLANT_ID)
    renderGuide(`/entheogens/plants/${PLANT_ID}`)

    await screen.findByRole('heading', { name: 'Safety & Contraindications' })
    expect(screen.getByText(plant.safety_notes)).toBeInTheDocument()
  })

  it('renders the doctrine of signatures text', async () => {
    const plant = await loadPlant(PLANT_ID)
    renderGuide(`/entheogens/plants/${PLANT_ID}`)

    expect(await screen.findByText(plant.doctrine_of_signatures)).toBeInTheDocument()
  })

  it('navigates to the full plant profile via the Full profile button', async () => {
    const user = userEvent.setup()
    const plant = await loadPlant(PLANT_ID)
    renderGuide(`/entheogens/plants/${PLANT_ID}`)

    await screen.findByRole('heading', { level: 2, name: plant.common_name })
    await user.click(screen.getByRole('button', { name: /full profile/i }))

    expect(
      await screen.findByRole('heading', { name: 'Full Profile Stub' }),
    ).toBeInTheDocument()
  })
})

describe('EntheogenicPlantDetail — loading and not found', () => {
  it('shows a loading state before the plant resolves', () => {
    renderGuide(`/entheogens/plants/${PLANT_ID}`)

    // Loading is now a Skeleton group announced once via role="status"
    // rather than a bare "Loading…" string.
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
  })

  it('shows a not-found state for an unknown plant id', async () => {
    renderGuide('/entheogens/plants/999999')

    // The bare "Plant not found." string is now an EmptyState headline.
    expect(await screen.findByText('Plant not found')).toBeInTheDocument()
  })
})
