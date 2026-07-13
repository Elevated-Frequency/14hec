import { useMemo } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { api } from '@/data/api'
import type { Plant } from '../../types'
import Button from '@/components/design-system/atoms/Button'
import Skeleton from '@/components/design-system/atoms/Skeleton'
import Type from '@/components/design-system/atoms/Type'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'
import DetailSection from '@/components/design-system/components/DetailSection'
import EmptyState from '@/components/design-system/components/EmptyState'
import ResourceBoundary from '@/components/design-system/components/ResourceBoundary'
import { useResource } from '@/components/design-system/hooks/useResource'
import PageLayout from '@/components/design-system/layouts/PageLayout'
import HeroHeader from '@/components/design-system/components/headers/HeroHeader'
import {
  heroGradients,
  type HeroGradientKey,
} from '@/components/design-system/components/headers/heroGradients'
import { computePlanetaryTiming } from '@/lib/astro'
import { useGeolocation } from '@/hooks/useGeolocation'
import { usePageMeta } from '@/components/layout/MobileTopBar'

const DEFAULT_COORDS = { latitude: 40.7128, longitude: -74.006 }

function getOptimalActivities(planetName: string): string[] {
  const activities: Record<string, string[]> = {
    Sun: ['Harvesting solar herbs (rosemary, St. John\'s Wort)', 'Preparing vitalizing tonics', 'Setting intentions for healing'],
    Moon: ['Harvesting lunar herbs (mugwort, jasmine)', 'Making flower essences', 'Dream work preparations', 'Planting by moonlight'],
    Mercury: ['Studying herbal properties', 'Blending tinctures', 'Communication about healing', 'Preparing nervine herbs'],
    Venus: ['Harvesting flowers for beauty preparations', 'Making rose water', 'Preparing love and harmony elixirs'],
    Mars: ['Harvesting roots and protective herbs', 'Making stimulating preparations', 'Physical cleansing rituals'],
    Jupiter: ['Expanding herbal knowledge', 'Making liver tonics', 'Generous giving of medicine', 'Planting for abundance'],
    Saturn: ['Harvesting bark and structural herbs', 'Making long-term tinctures', 'Bone and joint preparations', 'Grounding practices']
  }
  return activities[planetName] || []
}

const planetSymbols: Record<string, string> = {
  Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀',
  Mars: '♂', Jupiter: '♃', Saturn: '♄'
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export default function PlanetaryTimingDetail() {
  const { planet: planetSlug } = useParams()
  const { search } = useLocation()
  usePageMeta({ back: `/astrology/planetary-timing${search}` })
  const planetName = planetSlug
    ? planetSlug.charAt(0).toUpperCase() + planetSlug.slice(1).toLowerCase()
    : ''

  const { resource: alignedPlants, retry } = useResource(async () => {
    if (!planetName) return []
    const allPlanets = await api.getPlanets()
    const planet = allPlanets.find((p) => p.name === planetName)
    if (!planet) return []
    const detail = await api.getPlanetById(planet.id)
    return detail?.plants ?? []
  }, [planetName])
  const { geo } = useGeolocation()

  const coords = geo.status === 'resolved'
    ? { latitude: geo.latitude, longitude: geo.longitude }
    : DEFAULT_COORDS

  const timing = useMemo(
    () => computePlanetaryTiming(new Date(), coords.latitude, coords.longitude),
    [coords.latitude, coords.longitude]
  )

  const currentHours = useMemo(() => {
    if (!timing) return []
    return timing.hours.filter(h => h.planet === planetName)
  }, [timing, planetName])

  if (!planetName || !planetSymbols[planetName]) {
    return (
      <PageLayout width="4xl" className="animate-fade-in">
        <EmptyState
          icon={'☽'}
          headline="Planet not found"
          action={
            <Button.Ghost route={`/astrology/planetary-timing${search}`}>
              Back to Planetary Timing
            </Button.Ghost>
          }
        >
          Only the seven classical planets keep planetary hours.
        </EmptyState>
      </PageLayout>
    )
  }

  const gradient =
    heroGradients[planetName.toLowerCase() as HeroGradientKey] ?? heroGradients.ambient

  return (
    <PageLayout width="4xl" className="animate-fade-in">
      <Button.Ghost
        route={`/astrology/planetary-timing${search}`}
        className="mb-4 hidden lg:inline-flex items-center gap-1"
      >
        {'←'} Planetary Timing
      </Button.Ghost>

      <HeroHeader gradient={gradient} className="mb-5">
        <div className="flex items-center gap-3 mb-1">
          <span aria-hidden="true" className="text-4xl">{planetSymbols[planetName]}</span>
          <Type.PageTitle className="mb-0">{planetName}-Aligned Plants</Type.PageTitle>
        </div>
        <Type.Caption as="p" className="mt-1">
          Plants best harvested, prepared, or taken during {planetName} hours and days.
        </Type.Caption>
      </HeroHeader>

      <div className="space-y-5">
        {currentHours.length > 0 && timing && (
          <DetailSection title={`${planetName} hours today`}>
            <ul className="list-none space-y-1">
              {currentHours.map(h => (
                <li key={h.startTime.getTime()} className="text-sm text-earth-400">
                  <span aria-hidden="true">{h.isDay ? '☉' : '☽'}</span>{' '}
                  {h.isDay ? 'Day' : 'Night'} hour {h.hourNumber} —{' '}
                  {formatTime(h.startTime)} to {formatTime(h.endTime)}
                </li>
              ))}
            </ul>
          </DetailSection>
        )}

        <ResourceBoundary
          resource={alignedPlants}
          loading={
            <div
              role="status"
              aria-label="Loading plants"
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
            </div>
          }
          onRetry={retry}
        >
          {(plants) => (
            <DetailSection
              title="Plants"
              icon={'☘'}
              actions={
                plants.length > 0 ? <Type.Caption>{plants.length}</Type.Caption> : undefined
              }
            >
              {plants.length > 0 ? (
                <DetailLinkList columns={2}>
                  {plants.map((plant: Plant) => (
                    <DetailLinkList.Item
                      key={plant.id}
                      to={`/plants/${plant.id}`}
                      primary={plant.common_name}
                      secondary={<Type.Branded.Latin>{plant.latin_name}</Type.Branded.Latin>}
                    />
                  ))}
                </DetailLinkList>
              ) : (
                <EmptyState headline="No aligned plants">
                  No plants associated with this planet in the current database.
                </EmptyState>
              )}
            </DetailSection>
          )}
        </ResourceBoundary>

        <DetailSection title="Optimal Activities">
          <ul className="list-none space-y-1.5">
            {getOptimalActivities(planetName).map((act) => (
              <li key={act} className="text-sm text-earth-400">{act}</li>
            ))}
          </ul>
        </DetailSection>
      </div>
    </PageLayout>
  )
}
