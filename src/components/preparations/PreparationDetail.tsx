import { useLocation, useParams } from 'react-router-dom'
import { api } from '@/data/api'
import type { Preparation } from '@/types'
import Button from '@/components/design-system/atoms/Button'
import Skeleton from '@/components/design-system/atoms/Skeleton'
import Type from '@/components/design-system/atoms/Type'
import DetailFact, { DetailFactList } from '@/components/design-system/components/DetailFact'
import DetailSection from '@/components/design-system/components/DetailSection'
import EmptyState from '@/components/design-system/components/EmptyState'
import Notice from '@/components/design-system/components/Notice'
import ResourceBoundary from '@/components/design-system/components/ResourceBoundary'
import { useResource } from '@/components/design-system/hooks/useResource'
import { usePageMeta } from '@/components/layout/MobileTopBar'

// Absorption speed has no semantically honest Badge variant (it is
// neither evidence nor severity nor an element), so this stays a local
// span styled with token utilities: fast absorption reads green,
// moderate amber, slow/unknown neutral.
function absorptionBadgeClass(speed: string) {
  if (speed.includes('Fast')) return 'bg-green-500/10 text-green-300 ring-green-500/20'
  if (speed.includes('Moderate')) return 'bg-amber-500/10 text-amber-300 ring-amber-500/20'
  return 'bg-earth-700/20 text-earth-400 ring-earth-600/20'
}

function AbsorptionBadge({ speed }: { speed: string }) {
  const cls =
    'inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium tracking-wide ring-1 ring-inset ' +
    absorptionBadgeClass(speed)
  return <span className={cls}>{speed}</span>
}

export default function PreparationDetail() {
  const { id } = useParams<{ id: string }>()
  const { search } = useLocation()
  usePageMeta({ back: `/preparations${search}` })
  const { resource, retry } = useResource(() => api.getPreparationById(Number(id)), [id])

  return (
    <ResourceBoundary
      resource={resource}
      loading={<Skeleton.Detail />}
      missing={
        <EmptyState
          headline="Preparation not found"
          action={
            <Button.Ghost route={`/preparations${search}`}>
              {'←'} All preparations
            </Button.Ghost>
          }
        />
      }
      onRetry={retry}
    >
      {(prep) => <PreparationRecord prep={prep} search={search} />}
    </ResourceBoundary>
  )
}

function PreparationRecord({
  prep,
  search,
}: {
  prep: Preparation
  search: string
}) {
  return (
    <article className="max-w-4xl animate-fade-in">
      <Button.Ghost
        route={`/preparations${search}`}
        className="mb-4 hidden lg:inline-flex items-center gap-1"
      >
        {'←'} All preparations
      </Button.Ghost>

      <div className="flex items-center gap-3 mb-1">
        <Type.PageTitle>{prep.name}</Type.PageTitle>
        {prep.absorption_speed && (
          <AbsorptionBadge speed={prep.absorption_speed} />
        )}
      </div>
      <p className="text-earth-500 text-sm mb-6">
        How {prep.name.toLowerCase()} is prepared, and what to keep in mind
        while doing so.
      </p>

      <DetailFactList columns={2} className="mb-6">
        <DetailFact label="Solvent">{prep.solvent || '—'}</DetailFact>
        <DetailFact label="Best plant parts">{prep.best_plant_parts || '—'}</DetailFact>
        <DetailFact label="Concentration">{prep.concentration_level || '—'}</DetailFact>
        <DetailFact label="Shelf life">{prep.shelf_life || '—'}</DetailFact>
      </DetailFactList>

      {prep.general_instructions && (
        <DetailSection title="Instructions" className="mb-6">
          <div className="space-y-1.5">
            {prep.general_instructions
              .split('\n')
              .filter((s) => s.trim().length > 0)
              .map((step, i) => (
                <p key={i} className="text-sm text-earth-300 leading-relaxed">
                  {step}
                </p>
              ))}
          </div>
        </DetailSection>
      )}

      {prep.safety_notes && (
        <Notice title="Safety notes">{prep.safety_notes}</Notice>
      )}
    </article>
  )
}
