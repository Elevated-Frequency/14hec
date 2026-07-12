import type { ReactNode } from 'react'
import Type from '../atoms/Type'

export interface DetailFactListProps {
  columns?: 1 | 2 | 3
  className?: string
  children: ReactNode
}

const columnsClass: Record<NonNullable<DetailFactListProps['columns']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-2 md:grid-cols-3',
}

/**
 * Grid of key-value facts on a detail page — a `<dl>` so term/definition
 * pairs are announced as such. Compose with `DetailFact` children.
 *
 *   <DetailFactList>
 *     <DetailFact label="Ruling Planet">Mercury</DetailFact>
 *     <DetailFact label="Element">Air</DetailFact>
 *   </DetailFactList>
 */
export function DetailFactList({ columns = 2, className, children }: DetailFactListProps) {
  const classes = ['grid gap-3', columnsClass[columns], className].filter(Boolean).join(' ')
  return <dl className={classes}>{children}</dl>
}

export interface DetailFactProps {
  label: ReactNode
  className?: string
  children: ReactNode
}

/**
 * One key-value fact tile. Must be a child of `DetailFactList` (it renders
 * a `<dt>`/`<dd>` pair, valid only inside a `<dl>`).
 */
export default function DetailFact({ label, className, children }: DetailFactProps) {
  const classes = [
    'rounded-xl p-3.5 bg-white/[0.03] border border-white/[0.04]',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <Type.SectionLabel as="dt" className="mb-1">
        {label}
      </Type.SectionLabel>
      <dd className="text-sm text-earth-200">{children}</dd>
    </div>
  )
}
