// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Routes, Route } from 'react-router-dom'
import { screen, within } from '@testing-library/react'
import { renderWithRouter } from '@/test/render'
import { findProtocolBySlug } from './entheogenicProtocols'
import type { JourneyProtocol } from './entheogenicProtocols'
import EntheogenicGuide from './EntheogenicGuide'
import EntheogenicProtocolDetail from './EntheogenicProtocolDetail'

const PROTOCOL_SLUG = 'integration'

function loadProtocol(slug: string): JourneyProtocol {
  const protocol = findProtocolBySlug(slug)
  expect(protocol).not.toBeNull()
  if (!protocol) throw new Error(`Protocol ${slug} missing from config`)
  return protocol
}

function renderGuide(initialEntry: string) {
  return renderWithRouter(
    <Routes>
      <Route path="/entheogens" element={<EntheogenicGuide />}>
        <Route path="protocols/:slug" element={<EntheogenicProtocolDetail />} />
      </Route>
    </Routes>,
    { initialEntries: [initialEntry] },
  )
}

describe('EntheogenicProtocolDetail', () => {
  it('renders the protocol name as the pane heading with its description', async () => {
    const protocol = loadProtocol(PROTOCOL_SLUG)
    renderGuide(`/entheogens/protocols/${PROTOCOL_SLUG}`)

    expect(
      await screen.findByRole('heading', { level: 2, name: protocol.name }),
    ).toBeInTheDocument()
    // The description also appears in the guide's list row, so allow >1.
    expect(screen.getAllByText(protocol.description).length).toBeGreaterThan(0)
  })

  it('renders every phase as a heading inside the Journey Phases timeline', async () => {
    const protocol = loadProtocol(PROTOCOL_SLUG)
    expect(protocol.phases.length).toBeGreaterThan(0)
    renderGuide(`/entheogens/protocols/${PROTOCOL_SLUG}`)

    await screen.findByRole('heading', { level: 2, name: protocol.name })
    // The timeline is now a semantic <ol> inside a heading-labelled
    // section, so the phases are announced as an ordered list.
    const timeline = screen.getByRole('region', { name: 'Journey Phases' })
    expect(within(timeline).getAllByRole('listitem')).toHaveLength(
      protocol.phases.length,
    )
    for (const phase of protocol.phases) {
      expect(
        within(timeline).getByRole('heading', { name: phase.name }),
      ).toBeInTheDocument()
    }
  })

  it('renders each phase duration and guidance', async () => {
    const protocol = loadProtocol(PROTOCOL_SLUG)
    const phase = protocol.phases[0]
    expect(phase).toBeDefined()
    if (!phase) throw new Error('Protocol has no phases')
    renderGuide(`/entheogens/protocols/${PROTOCOL_SLUG}`)

    expect(await screen.findByText(phase.duration)).toBeInTheDocument()
    expect(screen.getByText(phase.guidance)).toBeInTheDocument()
  })
})

describe('EntheogenicProtocolDetail — protocol not found', () => {
  it('shows a not-found state for an unknown slug', async () => {
    renderGuide('/entheogens/protocols/nonexistent-protocol')

    // The bare "Protocol not found." string is now an EmptyState headline.
    expect(await screen.findByText('Protocol not found')).toBeInTheDocument()
  })
})
