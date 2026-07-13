// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Routes, Route } from 'react-router-dom'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import type { Plant, ZodiacSign } from '@/types'
import NatalInput from './NatalInput'

// Leo is a seed sign with a full complement: element, modality, ruling
// planet, ruled body areas, and aligned plants.
const SIGN_NAME = 'Leo'

function PlantDetailStub() {
  return <h1>Plant Detail Stub</h1>
}

async function loadSign(): Promise<ZodiacSign & { plants: Plant[] }> {
  const signs = await api.getZodiacSigns()
  const sign = signs.find((s) => s.name === SIGN_NAME)
  expect(sign).toBeDefined()
  if (!sign) throw new Error(`Sign ${SIGN_NAME} missing from seed data`)
  const detail = await api.getZodiacSignById(sign.id)
  expect(detail).not.toBeNull()
  if (!detail) throw new Error(`Sign ${sign.id} has no detail`)
  const plants = detail.plants ?? []
  if (plants.length === 0) throw new Error(`Sign ${SIGN_NAME} has no aligned plants`)
  return { ...detail, plants }
}

function renderNatal() {
  return renderWithRouter(
    <Routes>
      <Route path="/astrology/natal-chart" element={<NatalInput />} />
      <Route path="/plants/:id" element={<PlantDetailStub />} />
    </Routes>,
    { initialEntries: ['/astrology/natal-chart'] },
  )
}

async function submitSunSign(
  user: ReturnType<typeof userEvent.setup>,
  sign: ZodiacSign,
) {
  await user.click(screen.getByRole('radio', { name: 'Manual' }))
  const sunSelect = screen.getByRole('combobox', { name: 'Sun Sign (Vitality)' })
  await within(sunSelect).findByRole('option', {
    name: `${sign.symbol} ${sign.name}`,
  })
  await user.selectOptions(sunSelect, String(sign.id))
  await user.click(screen.getByRole('button', { name: 'Generate Plant Map' }))
}

describe('NatalInput — before generating', () => {
  it('shows the awaiting-placements state', async () => {
    renderNatal()

    expect(
      await screen.findByText(
        'Choose your placements and generate a personalized plant map.',
      ),
    ).toBeInTheDocument()
  })

  it('labels each birth-data field', async () => {
    renderNatal()

    expect(screen.getByLabelText(/birth date/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/birth time/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/latitude/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/longitude/i)).toBeInTheDocument()
  })
})

describe('NatalInput — manual placements', () => {
  it('tints each placement label with its role color, clear of the dim label register', async () => {
    const user = userEvent.setup()
    renderNatal()

    await user.click(screen.getByRole('radio', { name: 'Manual' }))

    const tints: [string, string][] = [
      ['Sun Sign (Vitality)', 'text-amber-400'],
      ['Moon Sign (Emotions)', 'text-blue-300'],
      ['Rising Sign (Body)', 'text-rose-300'],
    ]
    for (const [label, tint] of tints) {
      // The tint must sit on the element that directly wraps the label
      // text, with no competing text color on the same element — a tint
      // sharing an element with SectionLabel's baked earth-300 loses or
      // wins by stylesheet order, not by intent.
      const labelText = screen.getByText(label)
      expect(labelText.className).toContain(tint)
      expect(labelText.className).not.toContain('text-earth')
    }
  })


  it('renders a role card for the chosen Sun sign', async () => {
    const user = userEvent.setup()
    const sign = await loadSign()
    renderNatal()

    await submitSunSign(user, sign)

    expect(
      await screen.findByRole('heading', {
        name: new RegExp(`Sun in ${sign.name}`),
      }),
    ).toBeInTheDocument()
    expect(screen.getByText(sign.element)).toBeInTheDocument()
    expect(screen.getByText(sign.modality)).toBeInTheDocument()
    expect(
      screen.getByText(/Core vitality, life force, and constitutional strength/),
    ).toBeInTheDocument()
  })

  it('washes the role section in the tint its form heading uses', async () => {
    const user = userEvent.setup()
    const sign = await loadSign()
    renderNatal()

    await submitSunSign(user, sign)

    const section = await screen.findByRole('region', {
      name: new RegExp(`Sun in ${sign.name}`),
    })
    // Amber, the Sun tint of the form's "Sun Sign (Vitality)" heading.
    expect(section.className).toContain('from-amber-500')
  })

  it('shows the sign facts: body areas and ruling planet', async () => {
    const user = userEvent.setup()
    const sign = await loadSign()
    renderNatal()

    await submitSunSign(user, sign)

    await screen.findByText('Body Areas')
    expect(screen.getByText('Ruling Planet')).toBeInTheDocument()
    // Ruled body areas appear on the role card and again in the synthesis.
    expect(
      screen.getAllByText(sign.body_parts_ruled).length,
    ).toBeGreaterThanOrEqual(1)
  })

  it('lists the aligned plants and navigates to a plant on click', async () => {
    const user = userEvent.setup()
    const sign = await loadSign()
    const plant = sign.plants[0]
    if (!plant) throw new Error('Sign has no aligned plants')
    renderNatal()

    await submitSunSign(user, sign)

    const plantName = await screen.findByText(plant.common_name)
    expect(screen.getByText(plant.latin_name)).toBeInTheDocument()
    // Plant tiles render as real links (was: buttons + navigate()).
    expect(plantName.closest('a')).toHaveAttribute('href', `/plants/${plant.id}`)
    await user.click(plantName)

    expect(
      await screen.findByRole('heading', { name: 'Plant Detail Stub' }),
    ).toBeInTheDocument()
  })

  it('renders the chart synthesis', async () => {
    const user = userEvent.setup()
    const sign = await loadSign()
    renderNatal()

    await submitSunSign(user, sign)

    expect(
      await screen.findByRole('heading', { name: 'Chart Synthesis' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Your unique combination of placements/),
    ).toBeInTheDocument()
  })
})
