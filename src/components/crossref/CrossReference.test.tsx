// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Routes, Route } from 'react-router-dom'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import type { Ailment, ContraindicationResult, CrossRefResult } from '@/types'
import CrossReference from './CrossReference'

// Allergies is a seed ailment with both recommended plants and
// contraindicated ("avoid") plants, so one query exercises both groups.
const AILMENT_NAME = 'Allergies'

function PlantDetailStub() {
  return <h1>Plant Detail Stub</h1>
}

interface Fixture {
  ailment: Ailment
  recommended: CrossRefResult[]
  avoid: ContraindicationResult[]
}

async function loadFixture(): Promise<Fixture> {
  const ailments = await api.getAilments()
  const ailment = ailments.find((a) => a.name === AILMENT_NAME)
  expect(ailment).toBeDefined()
  if (!ailment) throw new Error(`Ailment ${AILMENT_NAME} missing from seed data`)
  const [recommended, avoid] = await Promise.all([
    api.crossReference({ ailmentId: ailment.id }),
    api.crossReferenceContraindications({ ailmentId: ailment.id }),
  ])
  if (recommended.length === 0) throw new Error('Fixture ailment has no recommendations')
  if (avoid.length === 0) throw new Error('Fixture ailment has no contraindications')
  return { ailment, recommended, avoid }
}

function uniquePlantCount(rows: { id: number }[]): number {
  return new Set(rows.map((r) => r.id)).size
}

function renderCrossRef() {
  return renderWithRouter(
    <Routes>
      <Route path="/crossref" element={<CrossReference />} />
      <Route path="/plants/:id" element={<PlantDetailStub />} />
    </Routes>,
    { initialEntries: ['/crossref'] },
  )
}

async function searchByAilment(
  user: ReturnType<typeof userEvent.setup>,
  ailment: Ailment,
) {
  const ailmentSelect = screen.getByRole('combobox', { name: 'Ailment' })
  await within(ailmentSelect).findByRole('option', { name: ailment.name })
  await user.selectOptions(ailmentSelect, String(ailment.id))
  await user.click(screen.getByRole('button', { name: 'Search' }))
}

describe('CrossReference — before searching', () => {
  it('shows the awaiting-search state', async () => {
    renderCrossRef()

    expect(
      await screen.findByText('Select at least one filter and click Search'),
    ).toBeInTheDocument()
  })
})

describe('CrossReference — search by ailment', () => {
  it('renders the recommended plants group with a count', async () => {
    const user = userEvent.setup()
    const { ailment, recommended } = await loadFixture()
    renderCrossRef()

    await searchByAilment(user, ailment)

    expect(
      await screen.findByRole('heading', { name: 'Recommended Plants' }),
    ).toBeInTheDocument()
    expect(
      screen.getAllByText(`${uniquePlantCount(recommended)} found`).length,
    ).toBeGreaterThanOrEqual(1)
  })

  it('renders a recommended plant with its correspondence details', async () => {
    const user = userEvent.setup()
    const { ailment, recommended } = await loadFixture()
    const first = recommended[0]
    if (!first) throw new Error('No recommended result')
    renderCrossRef()

    await searchByAilment(user, ailment)

    expect(await screen.findByText(first.common_name)).toBeInTheDocument()
    expect(screen.getByText(first.latin_name)).toBeInTheDocument()
    expect(
      screen.getAllByText(first.evidence_level).length,
    ).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText(first.category).length).toBeGreaterThanOrEqual(1)
  })

  it('shows the educational disclaimer with the results', async () => {
    const user = userEvent.setup()
    const { ailment } = await loadFixture()
    renderCrossRef()

    await searchByAilment(user, ailment)

    expect(
      await screen.findByText(/traditional ethnobotanical knowledge/),
    ).toBeInTheDocument()
  })

  it('renders the plants-to-avoid group with severity and reason', async () => {
    const user = userEvent.setup()
    const { ailment, avoid } = await loadFixture()
    const first = avoid[0]
    if (!first) throw new Error('No avoid result')
    renderCrossRef()

    await searchByAilment(user, ailment)

    expect(
      await screen.findByRole('heading', { name: 'Plants to Avoid' }),
    ).toBeInTheDocument()
    expect(
      screen.getAllByText(`${uniquePlantCount(avoid)} found`).length,
    ).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText(first.common_name).length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText(first.severity).length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText(first.reason)).toBeInTheDocument()
  })

  it('navigates to a plant from a recommended result', async () => {
    const user = userEvent.setup()
    const { ailment, recommended } = await loadFixture()
    const first = recommended[0]
    if (!first) throw new Error('No recommended result')
    renderCrossRef()

    await searchByAilment(user, ailment)

    const plantName = await screen.findByText(first.common_name)
    await user.click(plantName)

    expect(
      await screen.findByRole('heading', { name: 'Plant Detail Stub' }),
    ).toBeInTheDocument()
  })
})
