import { useEffect, useMemo, useState } from 'react'
import { useMatch, useParams } from 'react-router-dom'
import { api } from '@/data/api'
import type { Plant, ZodiacSign } from '@/types'
import Badge from '@/components/design-system/atoms/Badge'
import Skeleton from '@/components/design-system/atoms/Skeleton'
import Type from '@/components/design-system/atoms/Type'
import { ZodiacSymbol } from '@/components/design-system/atoms/ZodiacSymbol'
import DetailFact, {
  DetailFactList,
} from '@/components/design-system/components/DetailFact'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'
import EmptyState from '@/components/design-system/components/EmptyState'
import { RoutedListDetailLayout } from '@/components/design-system/layouts/ListDetailLayout'
import FlatListRow from '@/components/design-system/components/FlatListRow'
import ListDetailEmpty from '@/components/design-system/components/ListDetailEmpty'
import {
  ASTROLOGY_LIST_WIDTH,
  ASTROLOGY_TOP_INSET,
  slug,
} from './AstrologyShared'

function SignsList({ signs }: { signs: ZodiacSign[] }) {
  // The list lives in the parent route's element, so :slug isn't on the
  // params hierarchy here — useMatch reads it off the child route pattern
  // directly so the tile can self-mark as selected at rest.
  const match = useMatch('/astrology/signs/:slug')
  const activeSlug = match?.params.slug?.toLowerCase()

  return (
    <ul>
      {signs.map((sign) => {
        const IconComp =
          ZodiacSymbol[sign.name as keyof typeof ZodiacSymbol]
        if (!IconComp) return null
        const tintHex = sign.power_colors[0]?.hex
        const tileSlug = slug(sign.name)
        return (
          <li key={sign.id}>
            <FlatListRow
              to={tileSlug}
              tintHex={tintHex}
              selected={activeSlug === tileSlug}
              icon={<IconComp />}
              sandIcon={IconComp.source}
              primary={sign.name}
              secondary={
                <span className="capitalize">
                  {sign.element} · {sign.modality}
                </span>
              }
              aria-label={`${sign.name} — ${sign.element} ${sign.modality}`}
            />
          </li>
        )
      })}
    </ul>
  )
}

export default function SignsView() {
  const [signs, setSigns] = useState<ZodiacSign[]>([])

  useEffect(() => {
    api.getZodiacSigns().then(setSigns)
  }, [])

  return (
    <RoutedListDetailLayout
      list={<SignsList signs={signs} />}
      emptyDetail={
        <ListDetailEmpty
          icon={'☉'}
          message="Select a zodiac sign to view its correspondences."
        />
      }
      sidebarWidthClass={ASTROLOGY_LIST_WIDTH}
      topInset={ASTROLOGY_TOP_INSET}
    />
  )
}

/**
 * Power-color chip for the sign header. The hex is genuinely data-driven
 * (each sign's power colors come from the seed data), so an inline style
 * is unavoidable — but it is confined to the swatch dot only; the chip
 * surface itself uses token utilities.
 */
function PowerColorChip({ name, hex }: { name: string; hex: string }) {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium tracking-wide ring-1 ring-inset bg-white/[0.05] text-earth-200 ring-white/10">
      <span
        aria-hidden="true"
        className="w-2 h-2 rounded-full mr-1.5 inline-block ring-1 ring-inset ring-white/20"
        style={{ background: hex }}
      />
      {name}
    </span>
  )
}

type SignDetail = ZodiacSign & { plants?: Plant[] }

export function SignDetailView() {
  const { slug: signSlug } = useParams<{ slug: string }>()
  const [signs, setSigns] = useState<ZodiacSign[]>([])
  const [detail, setDetail] = useState<SignDetail | null>(null)

  useEffect(() => {
    api.getZodiacSigns().then(setSigns)
  }, [])

  const target = useMemo(
    () => signs.find((s) => slug(s.name) === signSlug?.toLowerCase()),
    [signs, signSlug],
  )

  useEffect(() => {
    if (target === undefined) {
      setDetail(null)
      return
    }
    let cancelled = false
    api.getZodiacSignById(target.id).then((d) => {
      if (!cancelled) setDetail(d)
    })
    return () => {
      cancelled = true
    }
  }, [target])

  if (signSlug && signs.length > 0 && target === undefined) {
    return (
      <EmptyState icon="☉" headline={<>Sign &ldquo;{signSlug}&rdquo; not found</>}>
        Choose a zodiac sign from the list.
      </EmptyState>
    )
  }

  if (!detail) {
    return (
      <div role="status" aria-label="Loading" className="p-6 animate-fade-in">
        <Skeleton className="h-12 w-56 mb-5" />
        <Skeleton className="h-28 w-full rounded-xl mb-5" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    )
  }

  const SignIcon = ZodiacSymbol[detail.name as keyof typeof ZodiacSymbol]

  return (
    <article className="p-6 animate-fade-in">
      <div className="flex items-center gap-4 mb-5">
        {SignIcon ? (
          <SignIcon className="text-5xl" />
        ) : (
          <span className="text-5xl font-symbol">{detail.symbol}</span>
        )}
        <div>
          <Type.PageTitle as="h2">{detail.name}</Type.PageTitle>
          <div className="flex flex-wrap gap-2 mt-1.5">
            <Badge variant={detail.element} className="capitalize">
              {detail.element}
            </Badge>
            {/* Modality (cardinal/fixed/mutable) has no Badge role in the
                design system, so this chip is local token utilities. */}
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium tracking-wide ring-1 ring-inset bg-earth-800/50 text-earth-300 ring-earth-600/20 capitalize">
              {detail.modality}
            </span>
            {detail.power_colors.map((c) => (
              <PowerColorChip key={c.name} name={c.name} hex={c.hex} />
            ))}
          </div>
        </div>
      </div>

      <DetailFactList columns={2} className="mb-5">
        <DetailFact label="Ruling Planet">
          {detail.ruling_planet_symbol} {detail.ruling_planet_name}
        </DetailFact>
        <DetailFact label="Date Range">
          {detail.date_range_start} to {detail.date_range_end}
        </DetailFact>
        <DetailFact label="Body Parts Ruled" className="col-span-2">
          {detail.body_parts_ruled}
        </DetailFact>
        {detail.power_colors.length > 0 && (
          <DetailFact label="Power Color" className="col-span-2">
            <div className="flex flex-wrap gap-4 mt-1">
              {detail.power_colors.map((c) => (
                <div key={c.name} className="flex items-center gap-2">
                  {/* Swatch dot — hex comes from the seed data, so the
                      inline style is confined to this dot only. */}
                  <span
                    aria-hidden="true"
                    className="w-7 h-7 rounded-full ring-1 ring-inset ring-white/10 shadow-inner"
                    style={{ background: c.hex }}
                  />
                  <span className="text-earth-200">{c.name}</span>
                </div>
              ))}
            </div>
            {detail.power_color_meaning && (
              <Type.Caption as="p" className="mt-3 italic">
                {detail.power_color_meaning}
              </Type.Caption>
            )}
          </DetailFact>
        )}
      </DetailFactList>

      <Type.Body className="mb-5">{detail.description}</Type.Body>

      {detail.plants && detail.plants.length > 0 && (
        <section aria-label="Associated Plants">
          <Type.SectionLabel as="h3" className="mb-2">
            Associated Plants
          </Type.SectionLabel>
          <DetailLinkList>
            {detail.plants.map((plant) => (
              <DetailLinkList.Item
                key={plant.id}
                to={`/plants/${plant.id}`}
                primary={plant.common_name}
                secondary={
                  <Type.Branded.Latin>{plant.latin_name}</Type.Branded.Latin>
                }
              />
            ))}
          </DetailLinkList>
        </section>
      )}
    </article>
  )
}
