// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { useSubmission } from './useSubmission'

describe('useSubmission — submit-driven query for form surfaces', () => {
  it('is idle until the first submit', () => {
    const { result } = renderHook(() => useSubmission(() => Promise.resolve([])))
    expect(result.current.resource.status).toBe('idle')
  })

  it('is loading during a submit, then loaded with the results', async () => {
    let release!: (value: string[]) => void
    const query = () => new Promise<string[]>((res) => (release = res))
    const { result } = renderHook(() => useSubmission(query))
    act(() => {
      void result.current.submit()
    })
    expect(result.current.resource.status).toBe('loading')
    await act(async () => release(['yarrow']))
    expect(result.current.resource).toEqual({ status: 'loaded', data: ['yarrow'] })
  })

  it('passes the submitted arguments to the query', async () => {
    const query = vi.fn((sun: number, moon: number) => Promise.resolve([sun, moon]))
    const { result } = renderHook(() => useSubmission(query))
    await act(async () => result.current.submit(4, 7))
    expect(query).toHaveBeenCalledWith(4, 7)
    expect(result.current.resource).toEqual({ status: 'loaded', data: [4, 7] })
  })

  it('settles to failed when the query rejects', async () => {
    const reason = new Error('unreachable')
    const { result } = renderHook(() => useSubmission(() => Promise.reject(reason)))
    await act(async () => result.current.submit())
    expect(result.current.resource).toEqual({ status: 'failed', error: reason })
  })

  it('retry re-runs the last submission with the same arguments', async () => {
    let failFirst = true
    const query = vi.fn((id: number) => {
      if (failFirst) {
        failFirst = false
        return Promise.reject(new Error('first try fails'))
      }
      return Promise.resolve([id])
    })
    const { result } = renderHook(() => useSubmission(query))
    await act(async () => result.current.submit(9))
    expect(result.current.resource.status).toBe('failed')
    await act(async () => result.current.retry())
    await waitFor(() => expect(result.current.resource).toEqual({ status: 'loaded', data: [9] }))
    expect(query).toHaveBeenLastCalledWith(9)
  })

  it('retry before any submit is a no-op', () => {
    const query = vi.fn(() => Promise.resolve([]))
    const { result } = renderHook(() => useSubmission(query))
    act(() => result.current.retry())
    expect(query).not.toHaveBeenCalled()
    expect(result.current.resource.status).toBe('idle')
  })

  it('reset returns the surface to idle', async () => {
    const { result } = renderHook(() => useSubmission(() => Promise.resolve(['yarrow'])))
    await act(async () => result.current.submit())
    act(() => result.current.reset())
    expect(result.current.resource.status).toBe('idle')
  })

  it('a superseded submit cannot clobber the newest one', async () => {
    let release!: (value: string[]) => void
    const slow = new Promise<string[]>((res) => (release = res))
    const queries = [() => slow, () => Promise.resolve(['newest'])]
    let call = 0
    const { result } = renderHook(() => useSubmission(() => queries[call++]()))
    act(() => {
      void result.current.submit()
    })
    act(() => {
      void result.current.submit()
    })
    await waitFor(() => expect(result.current.resource).toEqual({ status: 'loaded', data: ['newest'] }))
    await act(async () => release(['stale']))
    expect(result.current.resource).toEqual({ status: 'loaded', data: ['newest'] })
  })
})
