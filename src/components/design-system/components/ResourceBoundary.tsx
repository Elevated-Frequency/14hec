import type { ReactNode } from 'react'
import type { Resource } from '../utils/resource'
import EmptyState from './EmptyState'
import ErrorState from './ErrorState'

export interface ResourceBoundaryProps<T> {
  resource: Resource<T>
  /** Skeleton mirroring the eventual layout (design-system Rules #10). */
  loading: ReactNode
  /** Shown before a submit surface has run its first query. */
  idle?: ReactNode
  /** Shown when the query settled and found nothing. */
  missing?: ReactNode
  /** Re-runs the failed query; renders the retry button in the error leg. */
  onRetry?: () => void
  /** Renders the loaded data. */
  children: (data: T) => ReactNode
}

/**
 * The one place a view's async lifecycle turns into UI. Feature
 * components declare a node per leg instead of re-deriving the branch
 * order from sentinel values (design-system Rules #10).
 */
export default function ResourceBoundary<T>({
  resource,
  loading,
  idle = null,
  missing = <EmptyState headline="Nothing found here" />,
  onRetry,
  children,
}: ResourceBoundaryProps<T>) {
  switch (resource.status) {
    case 'idle':
      return <>{idle}</>
    case 'loading':
      return <>{loading}</>
    case 'missing':
      return <>{missing}</>
    case 'failed':
      return <ErrorState onRetry={onRetry}>Please try again.</ErrorState>
    case 'loaded':
      return <>{children(resource.data)}</>
  }
}
