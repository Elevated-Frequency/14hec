import { useLocation, useParams } from 'react-router-dom'
import { api } from '@/data/api'
import type { Ailment, AilmentDetail as AilmentDetailType } from '@/types'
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

const categoryBadgeVariant: Record<Ailment['category'], 'earth' | 'water' | 'air'> = {
  physical: 'earth',
  emotional: 'water',
  spiritual: 'air',
}

const categoryOrbColor: Record<Ailment['category'], string> = {
  physical: heroOrbs.botanical,
  emotional: heroOrbs.blue,
  spiritual: heroOrbs.gold,
}

export default function AilmentDetail() {
  const { id } = useParams()
  const { search } = useLocation()
  usePageMeta({ back: `/ailments${search}` })
  const { resource, retry } = useResource(() => api.getAilmentById(Number(id)), [id])

  return (
    <PageLayout width="4xl">
      <ResourceBoundary
        resource={resource}
        loading={<Skeleton.Detail />}
        missing={
          <EmptyState
            headline="Ailment not found"
            action={
              <Button.Ghost route={`/ailments${search}`}>
                {'←'} Back to Ailments
              </Button.Ghost>
            }
          />
        }
        onRetry={retry}
      >
        {(ailment) => <AilmentRecord ailment={ailment} search={search} />}
      </ResourceBoundary>
    </PageLayout>
  )
}

function AilmentRecord({
  ailment,
  search,
}: {
  ailment: AilmentDetailType
  search: string
}) {
  return (
    <div className="animate-fade-in">
      <Button.Ghost
        route={`/ailments${search}`}
        className="mb-4 hidden lg:inline-flex items-center gap-1"
      >
        {'←'} Back to Ailments
      </Button.Ghost>

      <HeroHeader orbs={categoryOrbColor[ailment.category]}>
        <div className="flex items-center gap-3 mb-2">
          <Type.Display>{ailment.name}</Type.Display>
          <Badge variant={categoryBadgeVariant[ailment.category]}>{ailment.category}</Badge>
        </div>
        <p className="text-sm text-earth-500">{ailment.body_system}</p>
        <p className="text-earth-300 mt-3 leading-relaxed">{ailment.description}</p>
        {ailment.symptoms && (
          <p className="text-sm text-earth-400 mt-3">
            <span className="text-earth-500 font-medium">Symptoms:</span> {ailment.symptoms}
          </p>
        )}
      </HeroHeader>

      {/* Astrological connections */}
      {(ailment.planetAssociations.length > 0 || ailment.zodiacAssociations.length > 0) && (
        <DetailSection.Celestial
          title="Astrological Associations"
          icon={'☉'}
          className="mb-6"
        >
          <ul role="list" className="list-none flex flex-wrap gap-3">
            {ailment.planetAssociations.map((assoc) => (
              <li
                key={assoc.planet_name}
                className="inline-flex items-center rounded-md px-3 py-1 text-sm ring-1 ring-inset bg-celestial-500/10 text-celestial-300 ring-celestial-500/20"
              >
                {assoc.symbol} {assoc.planet_name}
              </li>
            ))}
            {ailment.zodiacAssociations.map((assoc) => (
              <li
                key={assoc.sign_name}
                className="inline-flex items-center rounded-md px-3 py-1 text-sm ring-1 ring-inset bg-celestial-500/10 text-celestial-300 ring-celestial-500/20"
              >
                {assoc.symbol} {assoc.sign_name}
              </li>
            ))}
          </ul>
        </DetailSection.Celestial>
      )}

      <DetailSection title="Plant Recommendations" icon={'☘'}>
        {ailment.plantRecommendations.length > 0 ? (
          <DetailLinkList>
            {ailment.plantRecommendations.map((rec, i) => (
              <DetailLinkList.Item
                key={i}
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
                {rec.efficacy_notes && (
                  <p className="text-xs text-earth-400 mt-2 leading-relaxed">
                    {rec.efficacy_notes}
                  </p>
                )}
                {rec.dosage_notes && (
                  <p className="text-xs text-earth-500 mt-1">Dosage: {rec.dosage_notes}</p>
                )}
              </DetailLinkList.Item>
            ))}
          </DetailLinkList>
        ) : (
          <Type.Caption as="p">
            No plant recommendations found for this ailment.
          </Type.Caption>
        )}
      </DetailSection>

      {ailment.plantsToAvoid && ailment.plantsToAvoid.length > 0 && (
        <DetailSection.Danger title="Plants to Avoid" icon={'⛔'} className="mt-6">
          <DetailLinkList>
            {ailment.plantsToAvoid.map((plant, i) => (
              <DetailLinkList.Item
                key={i}
                to={`/plants/${plant.plant_id}`}
                primary={plant.common_name}
                secondary={<Type.Branded.Latin>{plant.latin_name}</Type.Branded.Latin>}
                trailing={
                  <Badge variant={`severity-${plant.severity}` as BadgeVariant}>
                    {plant.severity}
                  </Badge>
                }
              >
                {plant.reason && (
                  <p className="text-xs text-earth-400 mt-2 leading-relaxed">{plant.reason}</p>
                )}
                {plant.notes && (
                  <p className="text-xs text-earth-500 mt-1 italic">{plant.notes}</p>
                )}
              </DetailLinkList.Item>
            ))}
          </DetailLinkList>
        </DetailSection.Danger>
      )}
    </div>
  )
}
