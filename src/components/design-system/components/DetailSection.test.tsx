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

  it('renders the gold tone as the teachings wash — gold through a dark middle to a spirit-purple edge, with the warm glow', () => {
    render(<DetailSection.Gold title="What This Plant Teaches">Body.</DetailSection.Gold>)
    const section = screen.getByRole('region', { name: 'What This Plant Teaches' })
    expect(section.className).toContain('from-gold-500')
    expect(section.className).toContain('via-earth-950')
    expect(section.className).toContain('to-purple-500')
    expect(section.className).toContain('shadow-glass-gold')
  })

  // The sun/moon/rising icon tints below are the same classes NatalInput's
  // form headings use (ROLE_CONFIG), so a user can match each natal form
  // control to its result section by color. Change them together.
  it('washes the sun tone amber over celestial glass, icon matching the natal form heading', () => {
    render(<DetailSection.Sun title="Sun in Leo">Body.</DetailSection.Sun>)
    const section = screen.getByRole('region', { name: 'Sun in Leo' })
    expect(section.className).toContain('card-glow-celestial')
    expect(section.className).toContain('from-amber-500')
    expect(section.className).toContain('to-earth-950')
  })

  it('washes the moon tone blue over celestial glass', () => {
    render(<DetailSection.Moon title="Moon in Cancer">Body.</DetailSection.Moon>)
    const section = screen.getByRole('region', { name: 'Moon in Cancer' })
    expect(section.className).toContain('card-glow-celestial')
    expect(section.className).toContain('from-blue-500')
  })

  it('washes the rising tone rose over celestial glass', () => {
    render(<DetailSection.Rising title="Rising in Libra">Body.</DetailSection.Rising>)
    const section = screen.getByRole('region', { name: 'Rising in Libra' })
    expect(section.className).toContain('card-glow-celestial')
    expect(section.className).toContain('from-rose-500')
  })

  it('tints each natal role icon to its form-heading color', () => {
    render(
      <>
        <DetailSection.Sun title="Sun" icon="☉">Body.</DetailSection.Sun>
        <DetailSection.Moon title="Moon" icon="☽">Body.</DetailSection.Moon>
        <DetailSection.Rising title="Rising" icon="↑">Body.</DetailSection.Rising>
      </>,
    )
    const tints: [string, string][] = [
      ['Sun', 'text-amber-400'],
      ['Moon', 'text-blue-300'],
      ['Rising', 'text-rose-300'],
    ]
    for (const [name, tint] of tints) {
      const section = screen.getByRole('region', { name })
      const icon = section.querySelector('[aria-hidden="true"]')
      if (!icon) throw new Error(`expected an aria-hidden icon in the ${name} section`)
      expect(icon.className).toContain(tint)
    }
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
