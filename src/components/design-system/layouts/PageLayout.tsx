import type { ReactNode } from 'react'

export interface PageLayoutProps {
  /**
   * Content width cap. Defaults to the standard page cap; detail pages
   * that read better narrower declare it (`4xl`, `5xl`).
   */
  width?: '4xl' | '5xl' | '6xl' | '7xl'
  /** Merged onto the gutter element (page-transition animations). */
  className?: string
  children: ReactNode
}

// Literal classes so the Tailwind scanner sees them.
const widthClass: Record<NonNullable<PageLayoutProps['width']>, string> = {
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl',
}

/**
 * The standard page: gutter plus width cap, rendered by the view
 * itself. Views own their chrome, so a route can live anywhere in the
 * route tree — nested under its feature's list — and still lay out
 * correctly (ARCH-002). The viewport-owning canonical layouts
 * (CatalogLayout, TableLayout, ListDetailLayout) are this component's
 * siblings: a view renders exactly one of them, or PageLayout.
 */
export default function PageLayout({ width = '7xl', className, children }: PageLayoutProps) {
  const classes = ['px-4 md:px-8 py-6', widthClass[width], className]
    .filter(Boolean)
    .join(' ')
  return <div className={classes}>{children}</div>
}
