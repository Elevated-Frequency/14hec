import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export interface DetailLinkListProps {
  columns?: 1 | 2
  className?: string
  children: ReactNode
}

const columnsClass: Record<NonNullable<DetailLinkListProps['columns']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
}

/**
 * Related-entity links on a detail page — plants for an ailment, plants
 * aligned with a planet, ailments for a body system. A semantic list of
 * link tiles.
 *
 *   <DetailLinkList columns={2}>
 *     <DetailLinkList.Item
 *       to={`/plants/${plant.id}`}
 *       primary={plant.common_name}
 *       secondary={plant.latin_name}
 *       trailing={<Badge variant={rec.evidence_level}>{rec.evidence_level}</Badge>}
 *     />
 *   </DetailLinkList>
 */
function DetailLinkList({ columns = 1, className, children }: DetailLinkListProps) {
  const classes = ['grid gap-2.5', columnsClass[columns], className].filter(Boolean).join(' ')
  return (
    <ul role="list" className={`list-none ${classes}`}>
      {children}
    </ul>
  )
}

export interface DetailLinkItemProps {
  to: string
  /** Main label — the linked entity's name. */
  primary: ReactNode
  /** Supporting line under the primary label (Latin name, category). */
  secondary?: ReactNode
  /** Right-aligned content (badges, counts). */
  trailing?: ReactNode
  /** Extra rows under the primary/secondary block (correspondence details). */
  children?: ReactNode
}

function Item({ to, primary, secondary, trailing, children }: DetailLinkItemProps) {
  return (
    <li>
      <Link
        to={to}
        className="group block rounded-xl p-3 bg-white/[0.03] border border-white/[0.04] hover:bg-white/[0.06] hover:border-white/[0.08] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical-400"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-sm font-medium text-botanical-400 group-hover:text-botanical-300 transition-colors">
              {primary}
            </span>
            {secondary !== undefined && (
              <span className="block text-xs text-earth-500 mt-0.5">{secondary}</span>
            )}
          </div>
          {trailing !== undefined && <div className="flex-shrink-0">{trailing}</div>}
        </div>
        {children}
      </Link>
    </li>
  )
}
Item.displayName = 'DetailLinkList.Item'

export default Object.assign(DetailLinkList, { Item })
