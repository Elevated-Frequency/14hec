/**
 * The lifecycle of an async query behind a detail or results surface,
 * as one discriminated union (design-system Rules #10):
 *
 *   idle → loading → loaded | missing | failed
 *
 * `missing` means the query settled and found nothing (an api lookup
 * returned null for an unknown id). A query that resolves with an empty
 * array is `loaded` — zero results is the view's copy to write, not a
 * lifecycle state.
 */
export type Resource<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'loaded'; data: T }
  | { status: 'missing' }
  | { status: 'failed'; error: unknown }

export const IDLE: Resource<never> = { status: 'idle' }
export const LOADING: Resource<never> = { status: 'loading' }
export const MISSING: Resource<never> = { status: 'missing' }

export function loaded<T>(data: T): Resource<T> {
  return { status: 'loaded', data }
}

export function failed(error: unknown): Resource<never> {
  return { status: 'failed', error }
}

/** Map a resolved query value onto the union: nullish → missing, else loaded. */
export function settle<T>(value: T | null | undefined): Resource<T> {
  return value == null ? MISSING : loaded(value)
}
