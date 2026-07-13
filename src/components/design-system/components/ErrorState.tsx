import type { ReactNode } from 'react'
import Button from '../atoms/Button'
import Type from '../atoms/Type'

export interface ErrorStateProps {
  /** Decorative glyph above the headline. Always `aria-hidden`. */
  icon?: ReactNode
  headline?: ReactNode
  /** Renders a "Try again" button that re-runs the failed query. */
  onRetry?: () => void
  className?: string
  /** Body copy under the headline. */
  children?: ReactNode
}

/**
 * Centered icon + headline + body + retry affordance, for the failure
 * leg of a detail or results surface: the query rejected. Completes the
 * empty/loading/error trio with Skeleton and EmptyState (design-system
 * Rules #10). `role="alert"` so the failure is announced when it
 * replaces a loading skeleton.
 */
export default function ErrorState({
  icon = '⚠',
  headline = 'Something went wrong',
  onRetry,
  className,
  children,
}: ErrorStateProps) {
  const classes = ['text-center py-16', className].filter(Boolean).join(' ')
  return (
    <div role="alert" className={classes}>
      <div aria-hidden="true" className="text-3xl text-earth-600 mb-3">
        {icon}
      </div>
      <Type.CardTitle as="p" className="text-earth-300">
        {headline}
      </Type.CardTitle>
      {children !== undefined && (
        <Type.Caption as="p" className="mt-1">
          {children}
        </Type.Caption>
      )}
      {onRetry !== undefined && (
        <div className="mt-4 flex justify-center">
          <Button.Ghost onClick={onRetry}>Try again</Button.Ghost>
        </div>
      )}
    </div>
  )
}
