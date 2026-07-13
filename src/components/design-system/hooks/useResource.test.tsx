// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { useResource } from './useResource'

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('useResource — effect-driven query for detail routes', () => {
  it('is loading on mount, then loaded when the query resolves', async () => {
    const { result } = renderHook(() => useResource(() => Promise.resolve('yarrow'), []))
    expect(result.current.resource.status).toBe('loading')
    await waitFor(() => expect(result.current.resource).toEqual({ status: 'loaded', data: 'yarrow' }))
  })

  it('settles to missing when the query resolves null', async () => {
    const { result } = renderHook(() => useResource(() => Promise.resolve(null), []))
    await waitFor(() => expect(result.current.resource.status).toBe('missing'))
  })

  it('settles to failed when the query rejects', async () => {
    const reason = new Error('unreachable')
    const { result } = renderHook(() => useResource(() => Promise.reject(reason), []))
    await waitFor(() => expect(result.current.resource).toEqual({ status: 'failed', error: reason }))
  })

  it('retry re-runs the query after a failure', async () => {
    let calls = 0
    const query = () => {
      calls += 1
      return calls === 1 ? Promise.reject(new Error('first try fails')) : Promise.resolve('yarrow')
    }
    const { result } = renderHook(() => useResource(query, []))
    await waitFor(() => expect(result.current.resource.status).toBe('failed'))
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.resource).toEqual({ status: 'loaded', data: 'yarrow' }))
  })

  it('returns to loading and re-queries when a dep changes (route param)', async () => {
    const byId: Record<number, string> = { 1: 'yarrow', 2: 'nettle' }
    const { result, rerender } = renderHook(
      ({ id }) => useResource(() => Promise.resolve(byId[id]), [id]),
      { initialProps: { id: 1 } },
    )
    await waitFor(() => expect(result.current.resource).toEqual({ status: 'loaded', data: 'yarrow' }))
    rerender({ id: 2 })
    expect(result.current.resource.status).toBe('loading')
    await waitFor(() => expect(result.current.resource).toEqual({ status: 'loaded', data: 'nettle' }))
  })

  it('ignores a stale resolve from a superseded query', async () => {
    const first = deferred<string>()
    const second = deferred<string>()
    const queries = [first, second]
    const { result, rerender } = renderHook(
      ({ id }) => useResource(() => queries[id].promise, [id]),
      { initialProps: { id: 0 } },
    )
    rerender({ id: 1 })
    await act(async () => {
      second.resolve('current answer')
      first.resolve('stale answer')
    })
    await waitFor(() =>
      expect(result.current.resource).toEqual({ status: 'loaded', data: 'current answer' }),
    )
  })
})
