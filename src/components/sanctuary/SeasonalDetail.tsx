import { useState, useEffect } from 'react'
import { useLocation, useParams, Navigate, Link } from 'react-router-dom'
import { api } from '@/data/api'
import type { Plant, ZodiacSign } from '../../types'
import Text from '@/components/design-system/atoms/Text'
import Badge, { type BadgeVariant } from '@/components/design-system/atoms/Badge'
import GlassPanelHeader from '@/components/design-system/components/headers/GlassPanelHeader'
import DetailSection from '@/components/design-system/components/DetailSection'
import DetailFact, { DetailFactList } from '@/components/design-system/components/DetailFact'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'
import { SEASONS, getCurrentSeason, getSeasonBySlug } from './seasons'
import { usePageMeta } from '@/components/layout/MobileTopBar'

const ELEMENT_BADGE_VARIANTS: BadgeVariant[] = ['fire', 'water', 'air', 'earth']

function elementBadgeVariant(element: string): BadgeVariant | undefined {
  const variant = element.toLowerCase()
  return ELEMENT_BADGE_VARIANTS.find((v) => v === variant)
}

export default function SeasonalDetail() {
  const { season: seasonSlug } = useParams<{ season: string }>()
  const { search } = useLocation()
  usePageMeta({ back: `/seasonal${search}` })
  const season = seasonSlug ? getSeasonBySlug(seasonSlug) : undefined

  const [plants, setPlants] = useState<Plant[]>([])
  const [signs, setSigns] = useState<ZodiacSign[]>([])

  useEffect(() => {
    api.getPlants().then(setPlants)
    api.getZodiacSigns().then(setSigns)
  }, [])

  if (!season) {
    return <Navigate to="/seasonal" replace />
  }

  const findPlantByName = (name: string) => plants.find((p) => p.common_name === name)
  const currentSeason = getCurrentSeason()
  const seasonElementVariant = elementBadgeVariant(season.element)

  return (
    <div className="animate-fade-in">
      {/* Season selector — desktop only (preserves the tabbed layout on large screens) */}
      <div className="hidden md:block mb-6">
        <Text.PageTitle>Seasonal Guide</Text.PageTitle>
        <p className="text-sm text-earth-500 mt-1">
          Plants aligned with the rhythms of the year
        </p>
      </div>
      <div className="hidden md:grid grid-cols-4 gap-3 mb-8">
        {SEASONS.map((s) => (
          <Link
            key={s.slug}
            to={`/seasonal/${s.slug}`}
            aria-current={season.slug === s.slug ? 'page' : undefined}
            className={`card relative text-center block transition-all duration-300 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical-400 ${
              season.slug === s.slug ? 'ring-1 ring-inset ring-white/10' : ''
            }`}
            style={{
              background:
                season.slug === s.slug
                  ? s.gradient
                  : 'rgba(26, 25, 21, 0.65)',
              boxShadow:
                season.slug === s.slug
                  ? '0 0 30px rgba(255,255,255,0.03)'
                  : undefined,
            }}
          >
            <div className="text-2xl mb-1" aria-hidden="true">
              {s.icon}
            </div>
            <div
              className={`text-sm font-display font-medium ${
                season.slug === s.slug ? s.textColor : 'text-earth-400'
              }`}
            >
              {s.name}
            </div>
            <div className="text-[10px] text-earth-600 mt-0.5">{s.months}</div>
            {s.slug === currentSeason && (
              <div className="absolute top-2 right-2">
                <div className="w-2 h-2 rounded-full bg-botanical-400 animate-pulse-glow" />
              </div>
            )}
          </Link>
        ))}
      </div>

      {/* Season detail */}
      <div className="space-y-6 mt-4 md:mt-0 animate-fade-in-up">
        {/* Overview */}
        <GlassPanelHeader
          gradient={season.gradient}
          icon={season.icon}
          title={season.name}
          titleColor={season.textColor}
          metadata={
            <div className="flex items-center gap-2">
              {seasonElementVariant ? (
                <Badge variant={seasonElementVariant}>{season.element}</Badge>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium tracking-wide ring-1 ring-inset bg-earth-800/50 text-earth-300 ring-earth-600/20">
                  {season.element}
                </span>
              )}
              <span className="text-xs text-earth-500">{season.months}</span>
            </div>
          }
          description={season.description}
        >
          <DetailFactList columns={1} className="sm:grid-cols-2 mt-4">
            <DetailFact label="Active Signs">
              <span className="flex flex-wrap gap-2">
                {season.signs.map((signName) => {
                  const sign = signs.find((s) => s.name === signName)
                  const variant = sign ? elementBadgeVariant(sign.element) : undefined
                  return variant ? (
                    <Badge key={signName} variant={variant}>
                      {sign?.symbol} {signName}
                    </Badge>
                  ) : (
                    <span
                      key={signName}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium tracking-wide ring-1 ring-inset bg-earth-800/50 text-earth-300 ring-earth-600/20"
                    >
                      {signName}
                    </span>
                  )
                })}
              </span>
            </DetailFact>
            <DetailFact label="Body Focus">{season.bodyFocus}</DetailFact>
          </DetailFactList>
        </GlassPanelHeader>

        {/* Themes */}
        <ul
          role="list"
          aria-label={`${season.name} themes`}
          className="list-none flex flex-wrap gap-3"
        >
          {season.themes.map((theme) => (
            <li key={theme}>
              <span className="inline-flex items-center px-3 py-1 rounded-md text-[11px] font-medium tracking-wide ring-1 ring-inset bg-earth-800/40 text-earth-300 ring-earth-600/20">
                {theme}
              </span>
            </li>
          ))}
        </ul>

        {/* Seasonal Plants */}
        <DetailSection title={`${season.name} Plants`} icon="☘">
          <DetailLinkList columns={2}>
            {season.plantFocus.map((name) => {
              const plant = findPlantByName(name)
              return plant ? (
                <DetailLinkList.Item
                  key={name}
                  to={`/plants/${plant.id}`}
                  primary={name}
                  secondary={<span className="italic">{plant.latin_name}</span>}
                >
                  <p className="text-xs text-earth-500 mt-1 line-clamp-1">
                    {plant.energetic_quality}
                  </p>
                </DetailLinkList.Item>
              ) : (
                // A focus plant without a catalog record has nowhere to
                // link — a visually matching, non-interactive tile.
                <li
                  key={name}
                  className="rounded-xl p-3 bg-white/[0.03] border border-white/[0.04] opacity-50"
                >
                  <span className="block text-sm font-medium text-botanical-400">
                    {name}
                  </span>
                </li>
              )
            })}
          </DetailLinkList>
        </DetailSection>

        {/* Preparation Focus */}
        <DetailSection title="Recommended Preparations" icon="⚗">
          <ul role="list" className="list-none flex flex-wrap gap-3">
            {season.preparationFocus.map((prep) => (
              <li key={prep}>
                <Link
                  to="/preparations"
                  className="inline-block rounded-md hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical-400"
                >
                  <Badge.Conventional className="px-3 py-1.5">{prep}</Badge.Conventional>
                </Link>
              </li>
            ))}
          </ul>
        </DetailSection>

        {/* Seasonal Activities */}
        <DetailSection title="Seasonal Activities" icon="❁">
          <ol className="list-none space-y-2">
            {season.activities.map((activity, i) => (
              <li
                key={activity}
                className="flex items-center gap-3 rounded-xl p-3 bg-white/[0.03] border border-white/[0.04]"
              >
                <span
                  aria-hidden="true"
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs text-earth-500 font-medium flex-shrink-0 bg-earth-900/60 border border-white/[0.06]"
                >
                  {i + 1}
                </span>
                <span className="text-sm text-earth-300">{activity}</span>
              </li>
            ))}
          </ol>
        </DetailSection>
      </div>
    </div>
  )
}
