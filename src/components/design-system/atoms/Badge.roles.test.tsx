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
