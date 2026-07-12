import { useCallback, useEffect, useState } from 'react'
import { LOADING, failed, settle, type Resource } from '../utils/resource'

/**
 * Run an async query for a surface that loads on mount and reloads when
 * a route param changes — the detail-route half of the resource model
 * (submit surfaces use `useSubmission`). The returned resource is never
 * `idle`: it starts `loading` and settles to `loaded`, `missing`
 * (nullish resolve), or `failed`. `retry` re-runs the query in place.
 *
 * `query` is read on each run, so an inline closure is fine; `deps`
 * plays the same role as an effect dependency list.
 */
export function useResource<T>(
  query: () => Promise<T | null | undefined>,
  deps: unknown[],
): { resource: Resource<T>; retry: () => void } {
  const [resource, setResource] = useState<Resource<T>>(LOADING)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let superseded = false
    setResource(LOADING)
    query().then(
      (value) => {
        if (!superseded) setResource(settle(value))
      },
      (error) => {
        if (!superseded) setResource(failed(error))
      },
    )
    return () => {
      superseded = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller's deps stand in for the inline query closure
  }, [...deps, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  return { resource, retry }
}
