// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import Badge from './Badge'

describe('Badge — body-system category role', () => {
  it('resolves each anatomy category from data values', () => {
    render(
      <>
        <Badge variant="organ">organ</Badge>
        <Badge variant="gland">gland</Badge>
      </>,
    )
    expect(screen.getByText('organ').className).toContain('rose-500')
    expect(screen.getByText('gland').className).toContain('purple-500')
  })
})

describe('Badge — relevance role (body-system ailments)', () => {
  it('renders primary relevance green and secondary amber', () => {
    render(
      <>
        <Badge variant="relevance-primary">primary</Badge>
        <Badge variant="relevance-secondary">secondary</Badge>
      </>,
    )
    expect(screen.getByText('primary').className).toContain('green-500')
    expect(screen.getByText('secondary').className).toContain('amber-500')
  })
})

describe('Badge — neutral role (labels, not colored semantics)', () => {
  it('renders neutral as an earth-toned label chip', () => {
    render(<Badge.Neutral>cardinal</Badge.Neutral>)
    const chip = screen.getByText('cardinal')
    expect(chip.className).toContain('bg-earth-800/50')
    expect(chip.className).toContain('text-earth-300')
  })

  it('renders muted dimmer than neutral, for the receded tail of an ordinal scale', () => {
    render(
      <>
        <Badge.Neutral>secondary</Badge.Neutral>
        <Badge.Muted>tertiary</Badge.Muted>
      </>,
    )
    expect(screen.getByText('tertiary').className).toContain('text-earth-500')
    expect(screen.getByText('secondary').className).toContain('text-earth-300')
  })

  it('accepts extra classes so call sites can keep capitalize or padding tweaks', () => {
    render(<Badge.Neutral className="capitalize">mutable</Badge.Neutral>)
    expect(screen.getByText('mutable').className).toContain('capitalize')
  })
})

describe('Badge — absorption role (preparation absorption speed)', () => {
  it('renders the very-fast/fast/moderate/slow ordinal scale', () => {
    render(
      <>
        <Badge variant="absorption-very-fast">Very Fast (lungs)</Badge>
        <Badge variant="absorption-fast">Fast (sublingual)</Badge>
        <Badge variant="absorption-moderate">Moderate</Badge>
        <Badge variant="absorption-slow">Slow (digestive)</Badge>
      </>,
    )
    expect(screen.getByText('Fast (sublingual)').className).toContain('green-500')
    expect(screen.getByText('Moderate').className).toContain('amber-500')
    expect(screen.getByText('Slow (digestive)').className).toContain('earth-700')
  })

  it('renders very fast brighter than fast — two green tiers, ordered', () => {
    render(
      <>
        <Badge variant="absorption-very-fast">Very Fast (lungs)</Badge>
        <Badge variant="absorption-fast">Fast (sublingual)</Badge>
      </>,
    )
    expect(screen.getByText('Very Fast (lungs)').className).toContain('text-green-300')
    expect(screen.getByText('Fast (sublingual)').className).toContain('text-green-400')
  })
})

describe('Badge — correspondence role (plant/food correspondences)', () => {
  it('keeps correspondence clinical (blue) distinct from evidence clinical (green)', () => {
    render(
      <>
        <Badge variant="correspondence-clinical">clinical study</Badge>
        <Badge variant="clinical">clinical</Badge>
      </>,
    )
    expect(screen.getByText('clinical study').className).toContain('blue-500')
    expect(screen.getByText('clinical').className).toContain('green-500')
  })

  it('resolves underscore data keys like doctrine_of_signatures and tcm', () => {
    render(
      <>
        <Badge variant="correspondence-doctrine_of_signatures">signatures</Badge>
        <Badge variant="correspondence-tcm">TCM</Badge>
      </>,
    )
    expect(screen.getByText('signatures').className).toContain('amber-500')
    expect(screen.getByText('TCM').className).toContain('red-500')
  })
})
