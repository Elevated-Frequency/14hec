export interface SkeletonProps {
  /** Dimensions and radius — e.g. `h-64 w-full rounded-3xl`. */
  className?: string
}

/**
 * Shimmering loading placeholder. Blocks are `aria-hidden`; wrap a group
 * in an element with `role="status"` (or use `Skeleton.Detail`) so
 * assistive tech hears one loading announcement, not many.
 */
function Skeleton({ className }: SkeletonProps) {
  return <div aria-hidden="true" className={`skeleton ${className ?? ''}`.trim()} />
}

/**
 * The standard detail-page loading shape: back-link line, hero block,
 * then a two-column grid of section blocks. Mirrors the eventual layout
 * per the empty/loading/error rule (design-system Rules #10).
 */
function Detail() {
  return (
    <div role="status" aria-label="Loading" className="max-w-5xl animate-fade-in">
      <Skeleton className="h-8 w-32 mb-4" />
      <Skeleton className="h-64 w-full rounded-3xl mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="lg:col-span-2 h-40 rounded-2xl" />
      </div>
    </div>
  )
}
Detail.displayName = 'Skeleton.Detail'

export default Object.assign(Skeleton, { Detail })
