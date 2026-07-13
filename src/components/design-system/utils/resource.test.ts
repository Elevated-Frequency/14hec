import { IDLE, LOADING, MISSING, failed, loaded, settle } from './resource'

describe('Resource — the async lifecycle every detail and results surface shares', () => {
  it('loaded() wraps the data', () => {
    expect(loaded({ id: 42 })).toEqual({ status: 'loaded', data: { id: 42 } })
  })

  it('failed() carries the rejection reason', () => {
    const reason = new Error('network unreachable')
    expect(failed(reason)).toEqual({ status: 'failed', error: reason })
  })

  describe('settle — maps a resolved query value onto the union', () => {
    it('resolves data to loaded', () => {
      expect(settle('yarrow')).toEqual({ status: 'loaded', data: 'yarrow' })
    })

    it('resolves null to missing (api lookups return null for unknown ids)', () => {
      expect(settle(null)).toBe(MISSING)
    })

    it('resolves undefined to missing', () => {
      expect(settle(undefined)).toBe(MISSING)
    })

    it('keeps an empty array loaded — zero results is the view’s concern, not not-found', () => {
      expect(settle([])).toEqual({ status: 'loaded', data: [] })
    })

    it('keeps falsy-but-present values loaded', () => {
      expect(settle(0)).toEqual({ status: 'loaded', data: 0 })
      expect(settle('')).toEqual({ status: 'loaded', data: '' })
      expect(settle(false)).toEqual({ status: 'loaded', data: false })
    })
  })

  it('the stateless states are shared singletons', () => {
    expect(IDLE.status).toBe('idle')
    expect(LOADING.status).toBe('loading')
    expect(MISSING.status).toBe('missing')
  })
})
