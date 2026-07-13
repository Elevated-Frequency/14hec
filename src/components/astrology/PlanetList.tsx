import { useEffect, useMemo, useState } from 'react'
import { useMatch, useParams } from 'react-router-dom'
import { api } from '@/data/api'
import type { Plant, PlanetData } from '@/types'
import Skeleton from '@/components/design-system/atoms/Skeleton'
import Type from '@/components/design-system/atoms/Type'
import DetailFact, {
  DetailFactList,
} from '@/components/design-system/components/DetailFact'
import EmptyState from '@/components/design-system/components/EmptyState'
import ResourceBoundary from '@/components/design-system/components/ResourceBoundary'
import { useResource } from '@/components/design-system/hooks/useResource'
import { RoutedListDetailLayout } from '@/components/design-system/layouts/ListDetailLayout'
import PlanetFlatListRow from '@/components/design-system/components/PlanetFlatListRow'
import ListDetailEmpty from '@/components/design-system/components/ListDetailEmpty'
import { allPlanets, type PlanetVisual } from '@/components/design-system/components/planet/planetConfig'
import { AssociatedPlants } from './AssociatedPlants'
import { SIDEBAR_WIDTH_CLASS, TOP_INSET_CLASS, toSlug } from './astrology-layout'

// Planet name → PlanetVisual config. Visual configs live alongside the
// tile, so list rendering reads them directly without going through the
// data layer.
const PLANET_CONFIG: Record<string, PlanetVisual> = Object.fromEntries(
  allPlanets.map((p) => [p.name, p]),
)

function PlanetsList({ planets }: { planets: PlanetData[] }) {
  // Order tiles by the visual config order (Sun, Moon, Mercury, …) so
  // the column reads in classical sequence regardless of API ordering.
  const ordered = useMemo(() => {
    const byName = new Map(planets.map((p) => [p.name, p]))
    return allPlanets
      .map((cfg) => byName.get(cfg.name))
      .filter((p): p is PlanetData => p !== undefined)
  }, [planets])

  // Same pattern as SignList — read the active slug off the child route
  // directly since :slug isn't on this component's params hierarchy.
  const match = useMatch('/astrology/planets/:slug')
  const activeSlug = match?.params.slug?.toLowerCase()

  return (
    <ul>
      {ordered.map((planet) => {
        const config = PLANET_CONFIG[planet.name]
        if (!config) return null
        const tileSlug = toSlug(planet.name)
        return (
          <li key={planet.id}>
            <PlanetFlatListRow
              config={config}
              primary={planet.name}
              secondary={planet.associated_signs}
              to={tileSlug}
              selected={activeSlug === tileSlug}
              aria-label={`${planet.name} — ${planet.associated_signs}`}
            />
          </li>
        )
      })}
    </ul>
  )
}

export default function PlanetList() {
  const [planets, setPlanets] = useState<PlanetData[]>([])

  useEffect(() => {
    api.getPlanets().then(setPlanets)
  }, [])

  return (
    <RoutedListDetailLayout
      list={<PlanetsList planets={planets} />}
      emptyDetail={
        <ListDetailEmpty
          icon={'☉'}
          message="Select a planet to view its correspondences."
        />
      }
      sidebarWidthClass={SIDEBAR_WIDTH_CLASS}
      topInset={TOP_INSET_CLASS}
    />
  )
}

type PlanetFullDetail = PlanetData & { plants?: Plant[] }

export function PlanetDetail() {
  const { slug: planetSlug } = useParams<{ slug: string }>()
  const { resource, retry } = useResource(async () => {
    const planets = await api.getPlanets()
    const target = planets.find((p) => toSlug(p.name) === planetSlug?.toLowerCase())
    if (target === undefined) return null
    return api.getPlanetById(target.id)
  }, [planetSlug])

  return (
    <ResourceBoundary
      resource={resource}
      loading={
        <div role="status" aria-label="Loading" className="p-6 animate-fade-in">
          <Skeleton className="h-12 w-56 mb-5" />
          <Skeleton className="h-28 w-full rounded-xl mb-5" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      }
      missing={
        <EmptyState icon="☉" headline={<>Planet &ldquo;{planetSlug}&rdquo; not found</>}>
          Choose a planet from the list.
        </EmptyState>
      }
      onRetry={retry}
    >
      {(detail) => <PlanetRecord detail={detail} />}
    </ResourceBoundary>
  )
}

function PlanetRecord({ detail }: { detail: PlanetFullDetail }) {
  return (
    <article className="p-6 animate-fade-in">
      <div className="flex items-center gap-4 mb-5">
        <span className="text-5xl">{detail.symbol}</span>
        <div>
          <Type.PageTitle as="h2">{detail.name}</Type.PageTitle>
          <Type.Caption as="p" className="mt-0.5">
            {detail.associated_signs}
          </Type.Caption>
        </div>
      </div>

      <DetailFactList columns={2} className="mb-5">
        <DetailFact label="Body Systems">{detail.body_systems}</DetailFact>
        <DetailFact label="Energetic Quality">
          {detail.energetic_quality}
        </DetailFact>
      </DetailFactList>

      <Type.Body className="mb-5">{detail.description}</Type.Body>

      <AssociatedPlants plants={detail.plants ?? []} />
    </article>
  )
}
