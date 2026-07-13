import type { ContraindicationResult, CrossRefResult } from '../../types'
import Type from '@/components/design-system/atoms/Type'
import Badge, { type BadgeVariant } from '@/components/design-system/atoms/Badge'
import Skeleton from '@/components/design-system/atoms/Skeleton'
import DetailSection from '@/components/design-system/components/DetailSection'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'
import EmptyState from '@/components/design-system/components/EmptyState'
import ResourceBoundary from '@/components/design-system/components/ResourceBoundary'
import type { Resource } from '@/components/design-system/utils/resource'

/**
 * Group flat cross-reference rows by plant id — one entry per plant,
 * carrying every correspondence row for that plant. Entry order follows
 * ascending plant id (numeric object-key order), matching the query's
 * grouping behavior since the view's introduction.
 */
export function groupByPlant<T extends { id: number }>(rows: T[]): [string, T[]][] {
  return Object.entries(
    rows.reduce<Record<number, T[]>>((acc, row) => {
      if (!acc[row.id]) acc[row.id] = []
      acc[row.id].push(row)
      return acc
    }, {}),
  )
}

/** What one cross-reference search returns: plants to use and plants to avoid. */
export interface CrossRefResultSet {
  recommended: CrossRefResult[]
  avoid: ContraindicationResult[]
}

export interface CrossReferenceResultsProps {
  /** The search's lifecycle, owned by the filter form's submission. */
  resource: Resource<CrossRefResultSet>
  /** Re-runs the last search after a failure. */
  onRetry: () => void
}

/**
 * The results half of the Cross-Reference engine: recommended plants and
 * plants to avoid, grouped by plant, with idle, loading, empty, and
 * error states.
 */
export default function CrossReferenceResults({
  resource,
  onRetry,
}: CrossReferenceResultsProps) {
  return (
    <ResourceBoundary
      resource={resource}
      loading={
        <div role="status" aria-label="Loading" className="max-w-4xl space-y-5">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      }
      idle={
        <EmptyState
          icon="⧖"
          headline="Select at least one filter and click Search"
          className="lg:h-full lg:flex lg:flex-col lg:justify-center lg:py-0"
        >
          Try: &ldquo;Anxiety&rdquo; + &ldquo;Pisces&rdquo; to find aligned plant
          remedies
        </EmptyState>
      }
      onRetry={onRetry}
    >
      {(resultSet) => <MatchedPlants resultSet={resultSet} />}
    </ResourceBoundary>
  )
}

function MatchedPlants({ resultSet }: { resultSet: CrossRefResultSet }) {
  const grouped = groupByPlant(resultSet.recommended)
  const avoidGrouped = groupByPlant(resultSet.avoid)

  return (
    <div className="animate-fade-in-up max-w-4xl space-y-6">
      <Type.Caption as="p">
        Information reflects traditional ethnobotanical knowledge and is for
        educational purposes only. Consult a qualified healthcare provider
        before using any herbal substance.
      </Type.Caption>

      <DetailSection.Botanical
        title="Recommended Plants"
        icon="☘"
        actions={<Type.Caption>{grouped.length} found</Type.Caption>}
      >
        {grouped.length > 0 ? (
          <DetailLinkList>
            {grouped.map(([plantId, items]) => {
              const first = items[0]
              return (
                <DetailLinkList.Item
                  key={plantId}
                  to={`/plants/${Number(plantId)}`}
                  primary={first.common_name}
                  secondary={<Type.Branded.Latin>{first.latin_name}</Type.Branded.Latin>}
                  trailing={
                    <Badge variant={first.category as BadgeVariant}>
                      {first.category}
                    </Badge>
                  }
                >
                  {first.energetic_quality && (
                    <p className="text-xs text-celestial-400/60 mt-2">
                      {first.energetic_quality}
                    </p>
                  )}
                  <div className="mt-2 space-y-2">
                    {items.map((item, i) => (
                      <div
                        key={i}
                        className="rounded-xl p-3 flex items-center gap-3 text-sm bg-white/[0.03]"
                      >
                        <span className="text-earth-300">{item.ailment_name}</span>
                        <span aria-hidden="true" className="text-botanical-700">
                          {'→'}
                        </span>
                        {item.part_type && (
                          <span className="text-earth-400 capitalize">
                            {item.part_type.replace('_', ' ')}
                          </span>
                        )}
                        {item.preparation_name && (
                          <>
                            <span className="text-earth-600">as</span>
                            <span className="text-earth-400">
                              {item.preparation_name}
                            </span>
                          </>
                        )}
                        <Badge
                          variant={item.evidence_level as BadgeVariant}
                          className="ml-auto"
                        >
                          {item.evidence_level}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </DetailLinkList.Item>
              )
            })}
          </DetailLinkList>
        ) : (
          <EmptyState
            className="py-8"
            headline="No recommended plants found for this combination."
          />
        )}
      </DetailSection.Botanical>

      {avoidGrouped.length > 0 && (
        <DetailSection.Danger
          title="Plants to Avoid"
          icon="⚠"
          actions={<Type.Caption>{avoidGrouped.length} found</Type.Caption>}
        >
          <DetailLinkList>
            {avoidGrouped.map(([plantId, items]) => {
              const first = items[0]
              return (
                <DetailLinkList.Item
                  key={plantId}
                  to={`/plants/${Number(plantId)}`}
                  primary={first.common_name}
                  secondary={<Type.Branded.Latin>{first.latin_name}</Type.Branded.Latin>}
                  trailing={
                    <Badge variant={first.category as BadgeVariant}>
                      {first.category}
                    </Badge>
                  }
                >
                  <div className="mt-2 space-y-2">
                    {items.map((item, i) => (
                      <div key={i} className="rounded-xl p-3 text-sm bg-red-500/[0.03]">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-earth-300">{item.ailment_name}</span>
                          <Badge
                            variant={`severity-${item.severity}` as BadgeVariant}
                            className="ml-auto"
                          >
                            {item.severity}
                          </Badge>
                        </div>
                        {item.reason && (
                          <p className="text-xs text-earth-400 mt-1">{item.reason}</p>
                        )}
                        {item.notes && (
                          <p className="text-xs text-earth-500 mt-1 italic">
                            {item.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </DetailLinkList.Item>
              )
            })}
          </DetailLinkList>
        </DetailSection.Danger>
      )}

      {grouped.length === 0 && avoidGrouped.length === 0 && (
        <EmptyState
          icon="⧖"
          headline="No matching plants found. Try broadening your search criteria."
        />
      )}
    </div>
  )
}
