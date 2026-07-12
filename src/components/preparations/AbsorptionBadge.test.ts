import { absorptionVariant } from './AbsorptionBadge'

describe('absorptionVariant — buckets free-text absorption speeds onto the Badge scale', () => {
  it('reads Very Fast as its own top tier', () => {
    expect(absorptionVariant('Very Fast (lungs)')).toBe('absorption-very-fast')
  })

  it('reads other Fast speeds as fast, including Moderate-Fast', () => {
    expect(absorptionVariant('Fast (sublingual)')).toBe('absorption-fast')
    expect(absorptionVariant('Moderate-Fast')).toBe('absorption-fast')
  })

  it('reads Moderate as moderate', () => {
    expect(absorptionVariant('Moderate')).toBe('absorption-moderate')
  })

  it('reads everything else as slow — the receded end of the scale', () => {
    expect(absorptionVariant('Slow (digestive)')).toBe('absorption-slow')
    expect(absorptionVariant('Immediate (energetic)')).toBe('absorption-slow')
  })

  it('matches case-insensitively — seed data casing is not a contract', () => {
    expect(absorptionVariant('very fast (lungs)')).toBe('absorption-very-fast')
    expect(absorptionVariant('FAST')).toBe('absorption-fast')
    expect(absorptionVariant('moderate')).toBe('absorption-moderate')
  })
})
