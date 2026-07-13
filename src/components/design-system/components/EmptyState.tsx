import type { ReactNode } from 'react'
import Type from '../atoms/Type'

export interface EmptyStateProps {
  /** Decorative glyph above the headline. Always `aria-hidden`. */
  icon?: ReactNode
  headline: ReactNode
  /** Optional action below the body (a button or link). */
  action?: ReactNode
  className?: string
  /** Body copy under the headline. */
  children?: ReactNode
}

/**
 * Centered icon + headline + body + optional action, for the non-happy
 * paths of a detail or results surface: entity not found, query returned
 * nothing, form not yet submitted. Replaces bare inline strings per the
 * empty/loading/error rule (design-system Rules #10).
 */
export default function EmptyState({
  icon,
  headline,
  action,
  className,
  children,
}: EmptyStateProps) {
  const classes = ['text-center py-16', className].filter(Boolean).join(' ')
  return (
    <div className={classes}>
      {icon !== undefined && (
        <div aria-hidden="true" className="text-3xl text-earth-600 mb-3">
          {icon}
        </div>
      )}
      <Type.CardTitle as="p" className="text-earth-300">
        {headline}
      </Type.CardTitle>
      {children !== undefined && (
        <Type.Caption as="p" className="mt-1">
          {children}
        </Type.Caption>
      )}
      {action !== undefined && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}
