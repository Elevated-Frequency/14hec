import { useLocation, useParams } from 'react-router-dom'
import { api } from '@/data/api'
import type { BodySystemDetail, BodySystemPlantPart } from '@/types'
import Badge, { type BadgeVariant } from '@/components/design-system/atoms/Badge'
import Button from '@/components/design-system/atoms/Button'
import Skeleton from '@/components/design-system/atoms/Skeleton'
import Type from '@/components/design-system/atoms/Type'
import DetailFact, { DetailFactList } from '@/components/design-system/components/DetailFact'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'
import DetailSection from '@/components/design-system/components/DetailSection'
import EmptyState from '@/components/design-system/components/EmptyState'
import ResourceBoundary from '@/components/design-system/components/ResourceBoundary'
import { useResource } from '@/components/design-system/hooks/useResource'
import PageLayout from '@/components/design-system/layouts/PageLayout'
import HeroHeader from '@/components/design-system/components/headers/HeroHeader'
import { heroOrbs } from '@/components/design-system/components/headers/heroGradients'
import { usePageMeta } from '@/components/layout/MobileTopBar'

const CORRESPONDENCE_LABELS: Record<string, string> = {
  doctrine_of_signatures: 'Doctrine of Signatures',
  traditional_herbalism:  'Traditional Herbalism',
  nutritional:            'Nutritional',
  tcm:                    'TCM',
  ayurvedic:              'Ayurvedic',
  clinical:               'Clinical',
}

const ailmentCategoryBadge: Record<string, BadgeVariant> = {
  physical: 'earth',
  emotional: 'water',
  spiritual: 'air',
}

// Hero orb color per body-system category. Sourced from the heroOrbs
// catalog where a matching hue exists; the rose wash for organs has no
// catalog entry, so it stays a local CSS color string (a data-driven
// value passed to HeroHeader's `orbs` prop, which is built for them).
const categoryOrbColor: Record<BodySystemDetail['category'], string> = {
  organ: 'rgba(244, 63, 94, 0.25)',
  system: heroOrbs.blue,
  gland: heroOrbs.celestial,
  tissue: heroOrbs.gold,
  structure: heroOrbs.botanical,
}

function correspondenceBadge(corr: BodySystemPlantPart) {
  return (
    <Badge variant={`correspondence-${corr.correspondence_type}`}>
      {CORRESPONDENCE_LABELS[corr.correspondence_type] || corr.correspondence_type}
    </Badge>
  )
}

function correspondenceDetails(corr: BodySystemPlantPart) {
  return (
    <>
      {corr.part_type && (
        <p className="text-xs text-earth-400 mt-2">
          <span className="text-earth-500 font-medium">Part:</span>{' '}
          {corr.part_type.replace(/_/g, ' ')}
        </p>
      )}
      {corr.signature_description && (
        <p className="text-sm text-earth-300 leading-relaxed mt-2">
          {corr.signature_description}
        </p>
      )}
      {corr.therapeutic_action && (
        <p className="text-xs text-earth-400 leading-relaxed mt-1">
          <span className="text-earth-500 font-medium">Therapeutic action:</span>{' '}
          {corr.therapeutic_action}
        </p>
      )}
      {corr.notes && <p className="text-xs text-earth-500 mt-1 italic">{corr.notes}</p>}
    </>
  )
}

/**
 * A correspondence with no plant record to link to — the same tile
 * surface as `DetailLinkList.Item`, minus the anchor.
 */
function CorrespondenceTile({
  corr,
  name,
}: {
  corr: BodySystemPlantPart
  name: string
}) {
  return (
    <li className="rounded-xl p-3 bg-white/[0.03] border border-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <span className="block text-sm font-medium text-earth-200">{name}</span>
        <div className="flex-shrink-0">{correspondenceBadge(corr)}</div>
      </div>
      {correspondenceDetails(corr)}
    </li>
  )
}

export default function BodySystemsDetail() {
  const { id } = useParams()
  const { search } = useLocation()
  usePageMeta({ back: `/body-systems${search}` })
  const { resource, retry } = useResource(() => api.getBodySystemById(Number(id)), [id])

  return (
    <PageLayout width="4xl">
      <ResourceBoundary
        resource={resource}
        loading={<Skeleton.Detail />}
        missing={
          <div className="animate-fade-in">
            <EmptyState
              icon={'⚕'}
              headline="Body system not found"
              action={
                <Button.Ghost route={`/body-systems${search}`}>
                  Back to Body Systems
                </Button.Ghost>
              }
            >
              No body system lives at this address.
            </EmptyState>
          </div>
        }
        onRetry={retry}
      >
        {(detail) => <BodySystemRecord detail={detail} search={search} />}
      </ResourceBoundary>
    </PageLayout>
  )
}

function BodySystemRecord({
  detail,
  search,
}: {
  detail: BodySystemDetail
  search: string
}) {
  const orbColor = categoryOrbColor[detail.category] ?? heroOrbs.botanical

  return (
    <div className="animate-fade-in">
      <Button.Ghost
        route={`/body-systems${search}`}
        className="mb-4 hidden lg:inline-flex items-center gap-1"
      >
        {'←'} Back to Body Systems
      </Button.Ghost>

      <HeroHeader orbs={orbColor}>
        <div className="flex items-center gap-3 mb-2">
          <Type.Display>{detail.name}</Type.Display>
          <Badge variant={detail.category}>{detail.category}</Badge>
        </div>
        <Type.Body className="mt-3">{detail.description}</Type.Body>
      </HeroHeader>

      <div className="space-y-6">
        {(detail.ruling_planet_name || detail.zodiac_sign_name) && (
          <DetailSection.Celestial title="Planetary & Zodiac Correspondences" icon={'☉'}>
            <DetailFactList>
              {detail.ruling_planet_name && (
                <DetailFact label="Ruling Planet">
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-2xl text-celestial-400">
                      {detail.ruling_planet_symbol}
                    </span>
                    {detail.ruling_planet_name}
                  </span>
                </DetailFact>
              )}
              {detail.zodiac_sign_name && (
                <DetailFact label="Zodiac Sign">
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-2xl text-celestial-400">
                      {detail.zodiac_sign_symbol}
                    </span>
                    {detail.zodiac_sign_name}
                  </span>
                </DetailFact>
              )}
            </DetailFactList>
          </DetailSection.Celestial>
        )}

        {(detail.tcm_element || detail.ayurvedic_dosha) && (
          <DetailSection title="Eastern Medicine Correspondences" icon={'☸'}>
            <DetailFactList>
              {detail.tcm_element && (
                <DetailFact label="TCM Element">{detail.tcm_element}</DetailFact>
              )}
              {detail.ayurvedic_dosha && (
                <DetailFact label="Ayurvedic Dosha">{detail.ayurvedic_dosha}</DetailFact>
              )}
            </DetailFactList>
          </DetailSection>
        )}

        {detail.ailments.length > 0 && (
          <DetailSection
            title="Associated Ailments"
            icon={'⚕'}
            actions={<Type.Caption>{detail.ailments.length}</Type.Caption>}
          >
            <DetailLinkList>
              {detail.ailments.map((ailment) => (
                <DetailLinkList.Item
                  key={`${ailment.body_system_id}-${ailment.ailment_id}`}
                  to={`/ailments/${ailment.ailment_id}`}
                  primary={ailment.ailment_name}
                  secondary={
                    <Badge variant={ailmentCategoryBadge[ailment.ailment_category] ?? 'air'}>
                      {ailment.ailment_category}
                    </Badge>
                  }
                  trailing={
                    <Badge variant={`relevance-${ailment.relevance}`}>
                      {ailment.relevance}
                    </Badge>
                  }
                >
                  {ailment.notes && (
                    <p className="text-xs text-earth-500 mt-2 leading-relaxed">
                      {ailment.notes}
                    </p>
                  )}
                </DetailLinkList.Item>
              ))}
            </DetailLinkList>
          </DetailSection>
        )}

        {detail.plantPartCorrespondences.length > 0 && (
          <DetailSection
            title="Plant Correspondences"
            icon={'☘'}
            actions={<Type.Caption>{detail.plantPartCorrespondences.length}</Type.Caption>}
          >
            <DetailLinkList>
              {detail.plantPartCorrespondences.map((corr) =>
                corr.plant_id && corr.plant_common_name ? (
                  <DetailLinkList.Item
                    key={corr.id}
                    to={`/plants/${corr.plant_id}`}
                    primary={corr.plant_common_name}
                    secondary={
                      corr.plant_latin_name && (
                        <Type.Branded.Latin>{corr.plant_latin_name}</Type.Branded.Latin>
                      )
                    }
                    trailing={correspondenceBadge(corr)}
                  >
                    {correspondenceDetails(corr)}
                  </DetailLinkList.Item>
                ) : (
                  <CorrespondenceTile key={corr.id} corr={corr} name="Unknown Plant" />
                ),
              )}
            </DetailLinkList>
          </DetailSection>
        )}

        {detail.foodCorrespondences.length > 0 && (
          <DetailSection
            title="Food Correspondences"
            icon={'❧'}
            actions={<Type.Caption>{detail.foodCorrespondences.length}</Type.Caption>}
          >
            <Type.Caption as="p" className="mb-4">
              Foods that support this body system through nutritional and signature
              correspondences
            </Type.Caption>
            <DetailLinkList>
              {detail.foodCorrespondences.map((food) => (
                <CorrespondenceTile
                  key={food.id}
                  corr={food}
                  name={food.food_name || food.plant_common_name || 'Unknown food'}
                />
              ))}
            </DetailLinkList>
          </DetailSection>
        )}
      </div>
    </div>
  )
}
