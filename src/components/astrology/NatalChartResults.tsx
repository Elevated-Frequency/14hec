import type { Plant, ZodiacSign } from '../../types'
import Type from '@/components/design-system/atoms/Type'
import Badge from '@/components/design-system/atoms/Badge'
import Skeleton from '@/components/design-system/atoms/Skeleton'
import DetailSection from '@/components/design-system/components/DetailSection'
import DetailFact, { DetailFactList } from '@/components/design-system/components/DetailFact'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'
import EmptyState from '@/components/design-system/components/EmptyState'
import ResourceBoundary from '@/components/design-system/components/ResourceBoundary'
import type { Resource } from '@/components/design-system/utils/resource'

export type NatalRole = 'Sun' | 'Moon' | 'Rising'

export interface PersonalizedResult {
  sign: ZodiacSign
  role: NatalRole
  plants: (Plant & { association_notes?: string })[]
}

const ROLE_GLYPHS: Record<NatalRole, string> = {
  Sun: '☉',
  Moon: '☽',
  Rising: '↑',
}

const ROLE_DESCRIPTIONS: Record<NatalRole, string> = {
  Sun: 'Core vitality, life force, and constitutional strength. Sun-aligned plants support your fundamental health pattern.',
  Moon: 'Emotional body, rhythms, and nurturing needs. Moon-aligned plants support your emotional and cyclical health.',
  Rising:
    'Physical body, outward expression, and first impressions. Rising-aligned plants support your physical vessel and how you interface with the world.',
}

// Modality (cardinal / fixed / mutable) has no Badge role in the design
// system; this is a local neutral chip built from Tailwind tokens.
const modalityChipClass =
  'inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium ' +
  'tracking-wide ring-1 ring-inset bg-earth-800/50 text-earth-300 ring-earth-600/20'

export interface NatalChartResultsProps {
  /** The plant map's lifecycle, owned by the input form's submission. */
  resource: Resource<PersonalizedResult[]>
  /** Re-runs the last plant-map generation after a failure. */
  onRetry: () => void
}

/**
 * The results half of the Astro-Botanical Chart view: one celestial
 * section per placement (Sun / Moon / Rising) plus a chart synthesis,
 * with idle, loading, empty, and error states.
 */
export default function NatalChartResults({ resource, onRetry }: NatalChartResultsProps) {
  return (
    <ResourceBoundary
      resource={resource}
      loading={
        <div role="status" aria-label="Loading" className="space-y-5">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      }
      idle={
        <EmptyState
          icon="✦"
          headline="Choose your placements and generate a personalized plant map."
        />
      }
      onRetry={onRetry}
    >
      {(results) => <PlantMap results={results} />}
    </ResourceBoundary>
  )
}

function PlantMap({ results }: { results: PersonalizedResult[] }) {
  if (results.length === 0) {
    return (
      <EmptyState
        icon="⭐"
        headline="Select at least one placement to generate your plant map."
      />
    )
  }

  return (
    <div className="space-y-5 animate-fade-in-up">
      {results.map((result) => (
        <DetailSection.Celestial
          key={result.role}
          icon={ROLE_GLYPHS[result.role]}
          title={`${result.role} in ${result.sign.name}`}
          actions={
            <div className="flex gap-2">
              <Badge variant={result.sign.element}>{result.sign.element}</Badge>
              <span className={modalityChipClass}>{result.sign.modality}</span>
            </div>
          }
        >
          <Type.Caption as="p" className="italic mb-4">
            {ROLE_DESCRIPTIONS[result.role]}
          </Type.Caption>

          <DetailFactList columns={2} className="mb-4">
            <DetailFact label="Body Areas">{result.sign.body_parts_ruled}</DetailFact>
            <DetailFact label="Ruling Planet">
              {result.sign.ruling_planet_symbol} {result.sign.ruling_planet_name}
            </DetailFact>
          </DetailFactList>

          {result.plants.length > 0 ? (
            <>
              <Type.SectionLabel className="mb-2">Aligned Plants</Type.SectionLabel>
              <DetailLinkList columns={2}>
                {result.plants.map((plant) => (
                  <DetailLinkList.Item
                    key={plant.id}
                    to={`/plants/${plant.id}`}
                    primary={plant.common_name}
                    secondary={<Type.Branded.Latin>{plant.latin_name}</Type.Branded.Latin>}
                  />
                ))}
              </DetailLinkList>
            </>
          ) : (
            <Type.Caption as="p">
              No plants directly associated with this sign in the current database.
            </Type.Caption>
          )}
        </DetailSection.Celestial>
      ))}

      <DetailSection.Celestial icon="✦" title="Chart Synthesis">
        <Type.BodySmall as="p">
          Your unique combination of placements suggests attention to the body
          systems governed by your signs. Focus on plants that bridge these
          areas for holistic support. Use the Cross-Reference engine to find
          specific remedies for ailments related to your chart placements.
        </Type.BodySmall>
        <DetailFactList columns={3} className="mt-3">
          {results.map((r) => (
            <DetailFact key={r.role} label={r.role}>
              {r.sign.body_parts_ruled}
            </DetailFact>
          ))}
        </DetailFactList>
      </DetailSection.Celestial>
    </div>
  )
}
