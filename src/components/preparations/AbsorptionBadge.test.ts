import { absorptionVariant } from './AbsorptionBadge'

describe('absorptionVariant — buckets free-text absorption speeds onto the Badge scale', () => {
  it('reads any Fast speed as fast, including Very Fast and Moderate-Fast', () => {
    expect(absorptionVariant('Fast (sublingual)')).toBe('absorption-fast')
    expect(absorptionVariant('Very Fast (lungs)')).toBe('absorption-fast')
    expect(absorptionVariant('Moderate-Fast')).toBe('absorption-fast')
  })

  it('reads Moderate as moderate', () => {
    expect(absorptionVariant('Moderate')).toBe('absorption-moderate')
  })

  it('reads everything else as slow — the receded end of the scale', () => {
    expect(absorptionVariant('Slow (digestive)')).toBe('absorption-slow')
    expect(absorptionVariant('Immediate (energetic)')).toBe('absorption-slow')
  })
})
