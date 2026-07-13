import { useLocation, useParams } from 'react-router-dom'
import { api } from '@/data/api'
import type { WellnessGoalDetail as WellnessGoalDetailType } from '@/types'
import Badge, { type BadgeVariant } from '@/components/design-system/atoms/Badge'
import Button from '@/components/design-system/atoms/Button'
import Skeleton from '@/components/design-system/atoms/Skeleton'
import Type from '@/components/design-system/atoms/Type'
import DetailSection from '@/components/design-system/components/DetailSection'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'
import EmptyState from '@/components/design-system/components/EmptyState'
import ResourceBoundary from '@/components/design-system/components/ResourceBoundary'
import { useResource } from '@/components/design-system/hooks/useResource'
import PageLayout from '@/components/design-system/layouts/PageLayout'
import HeroHeader from '@/components/design-system/components/headers/HeroHeader'
import { heroOrbs } from '@/components/design-system/components/headers/heroGradients'
import { usePageMeta } from '@/components/layout/MobileTopBar'

export default function WellnessDetail() {
  const { id } = useParams()
  const { search } = useLocation()
  usePageMeta({ back: `/wellness${search}` })
  const { resource, retry } = useResource(() => api.getWellnessGoalById(Number(id)), [id])

  return (
    <PageLayout width="4xl">
      <ResourceBoundary
        resource={resource}
        loading={<Skeleton.Detail />}
        missing={
          <EmptyState
            headline="Wellness goal not found"
            action={
              <Button.Ghost route={`/wellness${search}`}>
                {'←'} Back to Wellness Goals
              </Button.Ghost>
            }
          />
        }
        onRetry={retry}
      >
        {(goal) => <WellnessGoalRecord goal={goal} search={search} />}
      </ResourceBoundary>
    </PageLayout>
  )
}

function WellnessGoalRecord({
  goal,
  search,
}: {
  goal: WellnessGoalDetailType
  search: string
}) {
  return (
    <div className="animate-fade-in">
      <Button.Ghost
        route={`/wellness${search}`}
        className="mb-4 hidden lg:inline-flex items-center gap-1"
      >
        {'←'} Back to Wellness Goals
      </Button.Ghost>

      <HeroHeader orbs={heroOrbs.botanical}>
        <div className="flex items-center gap-2 mb-2">
          <span aria-hidden="true" className="text-lg opacity-50">{goal.category_icon}</span>
          <Type.SectionLabel as="span" className="text-earth-500">
            {goal.category_name}
          </Type.SectionLabel>
        </div>
        <Type.Display className="mb-2">{goal.name}</Type.Display>
        <p className="text-earth-300 leading-relaxed">{goal.description}</p>

        {goal.desired_outcome && (
          <div className="mt-4 rounded-xl p-3 bg-botanical-500/[0.06] border border-botanical-500/10">
            <span className="text-[10px] text-botanical-500 uppercase tracking-wider font-medium">
              Desired Outcome
            </span>
            <p className="text-sm text-botanical-300 mt-1">{goal.desired_outcome}</p>
          </div>
        )}

        {goal.body_system && (
          <p className="text-sm text-earth-500 mt-3">
            <span className="text-earth-400 font-medium">Body System:</span> {goal.body_system}
          </p>
        )}
      </HeroHeader>

      {/* Evidence & Lifestyle */}
      {(goal.evidence_summary || goal.lifestyle_notes) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {goal.evidence_summary && (
            <DetailSection title="Evidence Summary" icon={'⚖'}>
              <p className="text-xs text-earth-400 leading-relaxed">{goal.evidence_summary}</p>
            </DetailSection>
          )}
          {goal.lifestyle_notes && (
            <DetailSection title="Lifestyle Notes" icon={'☘'}>
              <p className="text-xs text-earth-400 leading-relaxed">{goal.lifestyle_notes}</p>
            </DetailSection>
          )}
        </div>
      )}

      <DetailSection
        title="Plant Allies"
        icon={'☘'}
        actions={
          <Type.Caption>{goal.plantRecommendations.length} plants</Type.Caption>
        }
      >
        {goal.plantRecommendations.length > 0 ? (
          <DetailLinkList>
            {goal.plantRecommendations.map((rec) => (
              <DetailLinkList.Item
                key={rec.id}
                to={`/plants/${rec.plant_id}`}
                primary={rec.common_name}
                secondary={<Type.Branded.Latin>{rec.latin_name}</Type.Branded.Latin>}
                trailing={
                  <Badge variant={rec.evidence_level as BadgeVariant}>
                    {rec.evidence_level}
                  </Badge>
                }
              >
                {(rec.part_type || rec.preparation_name) && (
                  <div className="flex gap-4 text-xs text-earth-400 mt-2">
                    {rec.part_type && (
                      <span>
                        <span className="text-earth-500 font-medium">Part:</span>{' '}
                        {rec.part_type.replace('_', ' ')}
                      </span>
                    )}
                    {rec.preparation_name && (
                      <span>
                        <span className="text-earth-500 font-medium">Prep:</span>{' '}
                        {rec.preparation_name}
                      </span>
                    )}
                  </div>
                )}
                {rec.mechanism && (
                  <p className="text-xs text-earth-400 mt-2 leading-relaxed">
                    <span className="text-earth-500 font-medium">How it works:</span>{' '}
                    {rec.mechanism}
                  </p>
                )}
                {rec.efficacy_notes && (
                  <p className="text-xs text-earth-400 mt-1 leading-relaxed">
                    {rec.efficacy_notes}
                  </p>
                )}
                {rec.dosage_notes && (
                  <p className="text-xs text-earth-500 mt-1">
                    <span className="font-medium">Dosage:</span> {rec.dosage_notes}
                  </p>
                )}
              </DetailLinkList.Item>
            ))}
          </DetailLinkList>
        ) : (
          <Type.Caption as="p">
            No plant recommendations mapped yet for this goal.
          </Type.Caption>
        )}
      </DetailSection>
    </div>
  )
}
