import { useState, useEffect } from 'react'
import { useLocation, useParams, Navigate, Link } from 'react-router-dom'
import { api } from '@/data/api'
import type { Ailment, HMBSPlant } from '../../types'
import Text from '@/components/design-system/atoms/Text'
import Badge from '@/components/design-system/atoms/Badge'
import GlassPanelHeader from '@/components/design-system/components/headers/GlassPanelHeader'
import DetailSection from '@/components/design-system/components/DetailSection'
import DetailFact, { DetailFactList } from '@/components/design-system/components/DetailFact'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'
import EmptyState from '@/components/design-system/components/EmptyState'
import { getDomainByKey, HMBS_DOMAINS, STRENGTH_LABELS, type HMBSDomain } from './hmbs-domains'
import { usePageMeta } from '@/components/layout/MobileTopBar'

/**
 * Ritual list markers, keyed statically so Tailwind sees the literal
 * class names (a template string like `bg-${color}-400/50` is invisible
 * to the content scanner).
 */
const RITUAL_MARKER_CLASS: Record<HMBSDomain['key'], string> = {
  heart: 'bg-rose-400/50',
  mind: 'bg-blue-400/50',
  body: 'bg-green-400/50',
  spirit: 'bg-purple-400/50',
}

function StrengthBadge({ strength, domainKey }: { strength: string; domainKey: HMBSDomain['key'] }) {
  if (strength === 'primary') {
    return <Badge variant={domainKey}>{strength}</Badge>
  }
  const tone =
    strength === 'secondary'
      ? 'bg-earth-700/30 text-earth-300 ring-earth-600/20'
      : 'bg-earth-800/30 text-earth-500 ring-earth-700/20'
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium tracking-wide ring-1 ring-inset ${tone}`}
    >
      {strength}
    </span>
  )
}

export default function HMBSDomainDetail() {
  const { domain: domainKey } = useParams<{ domain: string }>()
  const { search } = useLocation()
  usePageMeta({ back: `/hmbs${search}` })
  const domain = domainKey ? getDomainByKey(domainKey) : undefined

  const [ailments, setAilments] = useState<Ailment[]>([])
  const [domainPlants, setDomainPlants] = useState<HMBSPlant[]>([])
  const [strengthFilter, setStrengthFilter] = useState<string>('')

  useEffect(() => {
    if (domain) {
      api.getAilments().then(setAilments)
    }
  }, [domain])

  useEffect(() => {
    if (domain) {
      api.getHMBSPlants(domain.key, strengthFilter || undefined).then(setDomainPlants)
    }
  }, [domain, strengthFilter])

  if (!domain) {
    return <Navigate to="/hmbs" replace />
  }

  const findAilmentByName = (name: string) =>
    ailments.find((a) => a.name.toLowerCase() === name.toLowerCase())

  return (
    <div className="animate-fade-in">
      {/* Domain switcher — desktop only */}
      <div className="hidden md:block mb-6">
        <Text.PageTitle>Heart · Mind · Body · Spirit</Text.PageTitle>
        <p className="text-sm text-earth-500 mt-1">
          Four domains of plant intelligence
        </p>
      </div>
      <div className="hidden md:grid grid-cols-4 gap-3 mb-8">
        {HMBS_DOMAINS.map((d) => (
          <Link
            key={d.key}
            to={`/hmbs/${d.key}`}
            aria-current={domain.key === d.key ? 'page' : undefined}
            className={`card relative text-center block transition-all duration-300 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical-400 ${
              domain.key === d.key ? 'ring-1 ring-inset ring-white/10' : ''
            }`}
            style={{
              background:
                domain.key === d.key
                  ? d.gradient
                  : 'rgba(26, 25, 21, 0.65)',
              boxShadow:
                domain.key === d.key
                  ? d.glowShadow
                  : undefined,
            }}
          >
            <div className="text-2xl mb-1" aria-hidden="true">
              {d.icon}
            </div>
            <div
              className={`text-sm font-display font-medium ${
                domain.key === d.key ? d.textColor : 'text-earth-400'
              }`}
            >
              {d.name}
            </div>
            <div className="text-[10px] text-earth-600 mt-0.5">{d.element}</div>
          </Link>
        ))}
      </div>

      <div className="space-y-6 mt-4 md:mt-0">
        {/* Domain Header */}
        <GlassPanelHeader
          gradient={domain.gradient}
          icon={domain.icon}
          title={`The ${domain.name} Domain`}
          titleColor={domain.textColor}
          metadata={<p className="text-xs text-earth-500">{domain.frequency}</p>}
          description={domain.description}
        >
          <DetailFactList columns={1} className="mt-4">
            <DetailFact label="Body Areas">{domain.bodyAreas}</DetailFact>
          </DetailFactList>
        </GlassPanelHeader>

        {/* Associated Plants */}
        <DetailSection
          title={`${domain.name} Plants`}
          icon="☘"
          actions={
            <div className="flex items-center gap-3">
              <span className="text-xs text-earth-500">({domainPlants.length})</span>
              <div className="flex gap-1.5" role="group" aria-label="Filter plants by strength">
                {['', 'primary', 'secondary', 'tertiary'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={strengthFilter === s}
                    onClick={() => setStrengthFilter(s)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical-400 ${
                      strengthFilter === s
                        ? `${domain.textColor} bg-white/[0.06] border-white/[0.08]`
                        : 'text-earth-500 hover:text-earth-300 border-transparent'
                    }`}
                  >
                    {s === '' ? 'All' : STRENGTH_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>
          }
        >
          <DetailLinkList columns={2}>
            {domainPlants.map((p) => (
              <DetailLinkList.Item
                key={p.plant_id}
                to={`/plants/${p.plant_id}`}
                primary={p.common_name}
                secondary={<span className="italic">{p.latin_name}</span>}
                trailing={<StrengthBadge strength={p.strength} domainKey={domain.key} />}
              >
                {p.reason && (
                  <p className="text-xs text-earth-500 mt-1.5 line-clamp-1">{p.reason}</p>
                )}
                {p.plant_part_affinity && (
                  <span className="text-[10px] text-earth-600 mt-1 block">
                    Part: {p.plant_part_affinity}
                  </span>
                )}
              </DetailLinkList.Item>
            ))}
          </DetailLinkList>
          {domainPlants.length === 0 && (
            <EmptyState headline="No plants found for this filter." />
          )}
        </DetailSection>

        {/* Associated Ailments */}
        <DetailSection title={`${domain.name} Ailments`} icon="⚕">
          <ul role="list" className="list-none flex flex-wrap gap-3">
            {domain.supportAilments.map((name) => {
              const ailment = findAilmentByName(name)
              return (
                <li key={name}>
                  {ailment ? (
                    <Link
                      to={`/ailments/${ailment.id}`}
                      className="inline-block rounded-md hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical-400"
                    >
                      <Badge variant={domain.key} className="px-3 py-1.5">
                        {name}
                      </Badge>
                    </Link>
                  ) : (
                    <Badge variant={domain.key} className="px-3 py-1.5">
                      {name}
                    </Badge>
                  )}
                </li>
              )
            })}
          </ul>
        </DetailSection>

        {/* Sanctuary Rituals */}
        <DetailSection title="Sanctuary Rituals" icon="☸">
          <p className="text-xs text-earth-500 mb-4">
            Practices for the {domain.name} Room in the physical sanctuary
          </p>
          <ol className="list-none space-y-2">
            {domain.rituals.map((ritual) => (
              <li
                key={ritual}
                className="flex items-center gap-3 rounded-xl p-3 bg-white/[0.03] border border-white/[0.04]"
              >
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${RITUAL_MARKER_CLASS[domain.key]}`}
                />
                <span className="text-sm text-earth-300">{ritual}</span>
              </li>
            ))}
          </ol>
        </DetailSection>
      </div>
    </div>
  )
}
