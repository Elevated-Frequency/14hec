// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import DetailFact, { DetailFactList } from './DetailFact'

describe('DetailFactList + DetailFact — key-value facts on detail pages', () => {
  it('renders facts as a description list of term/definition pairs', () => {
    render(
      <DetailFactList>
        <DetailFact label="Ruling Planet">Mercury</DetailFact>
        <DetailFact label="Element">Air</DetailFact>
      </DetailFactList>,
    )
    const terms = screen.getAllByRole('term')
    expect(terms.map((t) => t.textContent)).toEqual(['Ruling Planet', 'Element'])
    const definitions = screen.getAllByRole('definition')
    expect(definitions.map((d) => d.textContent)).toEqual(['Mercury', 'Air'])
  })

  it('lays the list out as a two-column grid by default', () => {
    const { container } = render(
      <DetailFactList>
        <DetailFact label="Body Areas">Lungs, hands</DetailFact>
      </DetailFactList>,
    )
    const dl = container.querySelector('dl')
    if (!dl) throw new Error('expected a <dl> element')
    expect(dl.className).toContain('grid-cols-2')
  })

  it('supports a single-column layout', () => {
    const { container } = render(
      <DetailFactList columns={1}>
        <DetailFact label="Solvent">Water</DetailFact>
      </DetailFactList>,
    )
    const dl = container.querySelector('dl')
    if (!dl) throw new Error('expected a <dl> element')
    expect(dl.className).toContain('grid-cols-1')
  })

  it('renders rich value content, not just strings', () => {
    render(
      <DetailFactList>
        <DetailFact label="Power Colors">
          <span data-testid="swatch" />
        </DetailFact>
      </DetailFactList>,
    )
    expect(screen.getByTestId('swatch')).toBeInTheDocument()
  })
})
