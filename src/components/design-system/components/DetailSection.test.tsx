// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import DetailSection from './DetailSection'

describe('DetailSection — content section card for detail pages', () => {
  it('renders a section landmark labelled by its title', () => {
    render(
      <DetailSection title="Plant Parts">
        <p>Root, leaf, flower.</p>
      </DetailSection>,
    )
    const section = screen.getByRole('region', { name: 'Plant Parts' })
    expect(section).toBeInTheDocument()
  })

  it('renders the title as an h2 in the type scale', () => {
    render(<DetailSection title="Astrology">Body.</DetailSection>)
    expect(screen.getByRole('heading', { level: 2, name: 'Astrology' })).toBeInTheDocument()
  })

  it('renders children as section content', () => {
    render(<DetailSection title="Compounds">Alkaloids and friends.</DetailSection>)
    expect(screen.getByText('Alkaloids and friends.')).toBeInTheDocument()
  })

  it('hides the decorative icon from assistive tech', () => {
    render(
      <DetailSection title="Doctrine" icon="☸">
        Body.
      </DetailSection>,
    )
    const section = screen.getByRole('region', { name: 'Doctrine' })
    const icon = section.querySelector('[aria-hidden="true"]')
    if (!icon) throw new Error('expected an aria-hidden icon element')
    expect(icon.textContent).toContain('☸')
  })

  it('applies the botanical glow surface via the Botanical compound variant', () => {
    render(<DetailSection.Botanical title="Doctrine of Signatures">Body.</DetailSection.Botanical>)
    const section = screen.getByRole('region', { name: 'Doctrine of Signatures' })
    expect(section.className).toContain('card-glow-botanical')
  })

  it('applies the celestial glow surface via the Celestial compound variant', () => {
    render(<DetailSection.Celestial title="Astrology">Body.</DetailSection.Celestial>)
    const section = screen.getByRole('region', { name: 'Astrology' })
    expect(section.className).toContain('card-glow-celestial')
  })

  it('tints the danger tone red, including the title', () => {
    render(<DetailSection.Danger title="Contraindications">Body.</DetailSection.Danger>)
    const section = screen.getByRole('region', { name: 'Contraindications' })
    expect(section.className).toContain('red-500')
    const heading = screen.getByRole('heading', { level: 2, name: 'Contraindications' })
    expect(heading.className).toContain('text-red-300')
  })

  it('tints the caution tone amber, including the title', () => {
    render(<DetailSection.Caution title="Safety Notes">Body.</DetailSection.Caution>)
    const section = screen.getByRole('region', { name: 'Safety Notes' })
    expect(section.className).toContain('amber-500')
    const heading = screen.getByRole('heading', { level: 2, name: 'Safety Notes' })
    expect(heading.className).toContain('text-amber-400')
  })

  it('merges caller classes onto the section element (for grid spans)', () => {
    render(
      <DetailSection title="Ailments" className="lg:col-span-2">
        Body.
      </DetailSection>,
    )
    const section = screen.getByRole('region', { name: 'Ailments' })
    expect(section.className).toContain('lg:col-span-2')
  })

  it('renders header actions alongside the title', () => {
    render(
      <DetailSection title="Plants" actions={<button>Filter</button>}>
        Body.
      </DetailSection>,
    )
    expect(screen.getByRole('button', { name: 'Filter' })).toBeInTheDocument()
  })
})
