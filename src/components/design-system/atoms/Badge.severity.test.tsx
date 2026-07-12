// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import Badge from './Badge'

describe('Badge — severity role (contraindications)', () => {
  it('renders high severity in the red treatment', () => {
    render(<Badge.SeverityHigh>high</Badge.SeverityHigh>)
    expect(screen.getByText('high').className).toContain('red-500')
  })

  it('renders moderate severity in the amber treatment', () => {
    render(<Badge.SeverityModerate>moderate</Badge.SeverityModerate>)
    expect(screen.getByText('moderate').className).toContain('amber-500')
  })

  it('renders low severity in the yellow treatment', () => {
    render(<Badge.SeverityLow>low</Badge.SeverityLow>)
    expect(screen.getByText('low').className).toContain('yellow-500')
  })

  it('resolves dynamically from data severity values via the variant prop', () => {
    render(<Badge variant="severity-moderate">moderate</Badge>)
    expect(screen.getByText('moderate').className).toContain('amber-500')
  })
})
