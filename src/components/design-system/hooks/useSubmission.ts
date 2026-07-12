import { useCallback, useRef, useState } from 'react'
import { IDLE, LOADING, failed, settle, type Resource } from '../utils/resource'

/**
 * Run an async query for a surface that queries on form submit — the
 * form half of the resource model (detail routes use `useResource`).
 * The resource starts `idle` (nothing asked yet), moves to `loading` on
 * `submit`, and settles to `loaded` or `failed`. `retry` re-runs the
 * last submission with the same arguments; `reset` returns to `idle`
 * (the Clear button).
 */
export function useSubmission<A extends unknown[], T>(
  query: (...args: A) => Promise<T>,
): {
  resource: Resource<T>
  submit: (...args: A) => Promise<void>
  retry: () => void
  reset: () => void
} {
  const [resource, setResource] = useState<Resource<T>>(IDLE)
  const lastArgs = useRef<A | null>(null)
  const run = useRef(0)

  const submit = useCallback(
    async (...args: A) => {
      lastArgs.current = args
      const thisRun = ++run.current
      setResource(LOADING)
      try {
        const value = await query(...args)
        if (run.current === thisRun) setResource(settle(value))
      } catch (error) {
        if (run.current === thisRun) setResource(failed(error))
      }
    },
    [query],
  )

  const retry = useCallback(() => {
    if (lastArgs.current !== null) void submit(...lastArgs.current)
  }, [submit])

  const reset = useCallback(() => {
    run.current += 1
    lastArgs.current = null
    setResource(IDLE)
  }, [])

  return { resource, submit, retry, reset }
}
