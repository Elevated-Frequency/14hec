import { useState, useEffect } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { api } from '@/data/api'
import { recentPlantsStore } from '@/data/recent-plants-store'
import type { PlantDetail as PlantDetailType, CollectionForPlant } from '../../types'
import Badge, { type BadgeVariant } from '@/components/design-system/atoms/Badge'
import Button from '@/components/design-system/atoms/Button'
import Skeleton from '@/components/design-system/atoms/Skeleton'
import Type from '@/components/design-system/atoms/Type'
import DetailFact, { DetailFactList } from '@/components/design-system/components/DetailFact'
import DetailSection from '@/components/design-system/components/DetailSection'
import EmptyState from '@/components/design-system/components/EmptyState'
import ResourceBoundary from '@/components/design-system/components/ResourceBoundary'
import { useResource } from '@/components/design-system/hooks/useResource'
import PageLayout from '@/components/design-system/layouts/PageLayout'
import Notice from '@/components/design-system/components/Notice'
import RecordTable from '@/components/design-system/components/RecordTable'
import HeroHeader from '@/components/design-system/components/headers/HeroHeader'
import { heroGradients, heroOrbs } from '@/components/design-system/components/headers/heroGradients'
import { usePageMeta } from '@/components/layout/MobileTopBar'

const ailmentCategoryBadge: Record<string, BadgeVariant> = {
  physical: 'earth',
  emotional: 'water',
  spiritual: 'air',
}

export default function PlantDetail() {
  const { id } = useParams()
  const { search } = useLocation()
  usePageMeta({ back: `/plants${search}` })
  const { resource, retry } = useResource(() => api.getPlantById(Number(id)), [id])

  useEffect(() => {
    recentPlantsStore.recordPlantView(Number(id))
  }, [id])

  return (
    <PageLayout width="5xl">
      <ResourceBoundary
        resource={resource}
        loading={<Skeleton.Detail />}
        missing={
          <div className="animate-fade-in">
            <EmptyState
              icon={'☘'}
              headline="Plant not found"
              action={<Button.Ghost route="/plants">Back to Plants</Button.Ghost>}
            >
              No plant lives at this address in the materia medica.
            </EmptyState>
          </div>
        }
        onRetry={retry}
      >
        {(plant) => <PlantRecord plant={plant} search={search} />}
      </ResourceBoundary>
    </PageLayout>
  )
}

function PlantRecord({
  plant,
  search,
}: {
  plant: PlantDetailType
  search: string
}) {
  const navigate = useNavigate()
  const [collections, setCollections] = useState<CollectionForPlant[]>([])
  const [showCollections, setShowCollections] = useState(false)

  useEffect(() => {
    api.getCollectionsForPlant(plant.id).then(setCollections).catch(() => {})
  }, [plant.id])

  async function toggleCollection(collectionId: number, currentlyIn: boolean) {
    if (currentlyIn) {
      await api.removePlantFromCollection(collectionId, plant.id)
    } else {
      await api.addPlantToCollection(collectionId, plant.id)
    }
    const updated = await api.getCollectionsForPlant(plant.id)
    setCollections(updated)
  }

  const saved = collections.some((c) => c.contains_plant)

  return (
    <div className="animate-fade-in">
      <Button.Ghost
        route={`/plants${search}`}
        className="mb-4 hidden lg:inline-flex items-center gap-1"
      >
        {'←'} Back to Plants
      </Button.Ghost>

      <HeroHeader
        gradient={heroGradients[plant.category]}
        orbs={[{ color: heroOrbs.botanical, size: 'w-60 h-60', position: 'top-0 right-0' }]}
      >
        <div className="flex items-start justify-between">
          <div>
            <Type.Branded.Display className="text-botanical-400 tracking-wide">
              {plant.common_name}
            </Type.Branded.Display>
            <p className="text-lg text-earth-500 mt-1">
              <Type.Branded.Latin>{plant.latin_name}</Type.Branded.Latin>
            </p>
            <p className="text-sm text-earth-600 mt-1">{plant.family}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Add to Collection */}
            <div className="relative">
              <Button.Ghost
                onClick={() => setShowCollections(!showCollections)}
                aria-expanded={showCollections}
                className={`text-xs flex items-center gap-1.5${
                  saved ? ' bg-rose-500/10 border-rose-500/20 text-rose-400' : ''
                }`}
              >
                {'♡'} {saved ? 'Saved' : 'Save'}
              </Button.Ghost>
              {showCollections && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-glass-dense rounded-xl overflow-hidden shadow-depth-xl z-30 animate-fade-in-down border border-white/[0.08]">
                  <div className="p-3 border-b border-white/[0.06]">
                    <span className="text-[10px] text-earth-500 uppercase tracking-[0.12em] font-medium">
                      Add to Collection
                    </span>
                  </div>
                  {collections.length === 0 ? (
                    <div className="p-4 text-center">
                      <p className="text-earth-500 text-xs mb-2">No collections yet</p>
                      <button
                        onClick={() => { setShowCollections(false); navigate('/collections') }}
                        className="text-xs text-botanical-400 hover:text-botanical-300 transition-colors"
                      >
                        Create one {'→'}
                      </button>
                    </div>
                  ) : (
                    <div className="max-h-48 overflow-y-auto">
                      {collections.map((col) => (
                        <button
                          key={col.id}
                          onClick={() => toggleCollection(col.id, !!col.contains_plant)}
                          className="w-full text-left px-4 py-2.5 flex items-center gap-3 border-b border-white/[0.03] hover:bg-white/[0.04] transition-colors duration-100"
                        >
                          <span className="text-sm opacity-50">{col.icon}</span>
                          <span className="text-earth-200 text-xs flex-1">{col.name}</span>
                          {col.contains_plant ? (
                            <span className="text-botanical-400 text-xs">{'✓'}</span>
                          ) : (
                            <span className="text-earth-600 text-xs">+</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="p-2 border-t border-white/[0.06]">
                    <button
                      onClick={() => { setShowCollections(false); navigate('/collections') }}
                      className="w-full text-center text-[10px] text-earth-500 hover:text-earth-300 py-1.5 transition-colors"
                    >
                      Manage Collections
                    </button>
                  </div>
                </div>
              )}
            </div>
            <Badge variant={plant.category} className="text-sm">{plant.category}</Badge>
          </div>
        </div>
        <p className="text-earth-300 mt-4 leading-relaxed">{plant.description}</p>
        {plant.category === 'entheogenic' && (
          <Notice title="Legal Notice" className="mt-4">
            This plant may be classified as a controlled substance under federal and/or state law.
            This entry is provided solely for educational, historical, and ethnobotanical reference. Nothing herein should
            be construed as encouraging illegal activity. Users are responsible for complying with all applicable laws.
          </Notice>
        )}
        {plant.energetic_quality && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-celestial-500 text-xs">Energetic Quality:</span>
            <span className="text-sm text-celestial-300">{plant.energetic_quality}</span>
          </div>
        )}
      </HeroHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Doctrine of Signatures */}
        {plant.doctrine_of_signatures && (
          <DetailSection.Botanical
            title="Doctrine of Signatures"
            icon={'☸'}
            className="lg:col-span-2"
          >
            <p className="text-earth-300 text-sm italic leading-relaxed pl-10">
              {plant.doctrine_of_signatures}
            </p>
          </DetailSection.Botanical>
        )}

        {/* Plant Parts */}
        <DetailSection title="Plant Parts" icon={'☘'}>
          <DetailFactList columns={1}>
            {plant.parts.map((part) => (
              <DetailFact
                key={part.id}
                label={<span className="capitalize">{part.part_type.replace('_', ' ')}</span>}
              >
                {part.typical_compounds && (
                  <p className="text-xs text-earth-400 mb-1">
                    <span className="text-earth-500 font-medium">Compounds:</span>{' '}
                    {part.typical_compounds}
                  </p>
                )}
                {part.therapeutic_properties && (
                  <p className="text-xs text-earth-400">
                    <span className="text-earth-500 font-medium">Properties:</span>{' '}
                    {part.therapeutic_properties}
                  </p>
                )}
              </DetailFact>
            ))}
          </DetailFactList>
        </DetailSection>

        {/* Astrological Correspondences */}
        <DetailSection.Celestial title="Astrology" icon={'☉'}>
          {plant.planetAssociations.length > 0 && (
            <div className="mb-4">
              <Type.SectionLabel className="mb-2">Planetary Rulers</Type.SectionLabel>
              <ul className="list-none space-y-2.5">
                {plant.planetAssociations.map((assoc) => (
                  <li
                    key={assoc.planet_id}
                    className="flex items-center gap-3 rounded-xl p-3 bg-white/[0.03] border border-white/[0.04]"
                  >
                    <span aria-hidden="true" className="text-2xl">{assoc.planet_symbol}</span>
                    <div>
                      <span className="text-earth-200 font-medium">{assoc.planet_name}</span>
                      <span className="text-xs text-earth-500 ml-2">
                        ({assoc.association_type.replace('_', ' ')})
                      </span>
                      {assoc.notes && <p className="text-xs text-earth-400 mt-0.5">{assoc.notes}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {plant.zodiacAssociations.length > 0 && (
            <div>
              <Type.SectionLabel className="mb-2">Zodiac Signs</Type.SectionLabel>
              <ul className="list-none flex flex-wrap gap-2">
                {plant.zodiacAssociations.map((assoc) => (
                  <li key={assoc.zodiac_sign_id} title={assoc.notes}>
                    <Badge variant={assoc.element as BadgeVariant} className="px-3 py-1">
                      {assoc.sign_symbol} {assoc.sign_name}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </DetailSection.Celestial>

        {/* Ailments & Preparations */}
        <DetailSection title="Ailments & Preparations" icon={'⚕'} className="lg:col-span-2">
          <RecordTable
            rows={plant.ailmentAssociations}
            rowKey={(assoc) => assoc.id}
            rowHref={(assoc) => `/ailments/${assoc.ailment_id}`}
            rowLabel={(assoc) => assoc.ailment_name}
            caption={`Ailments addressed by ${plant.common_name}, with plant part, preparation, evidence, and dosage`}
            columns={[
              {
                key: 'ailment',
                header: 'Ailment',
                primary: true,
                render: (assoc) => (
                  <>
                    <span className="text-earth-200">{assoc.ailment_name}</span>
                    <Badge
                      variant={ailmentCategoryBadge[assoc.ailment_category] ?? 'air'}
                      className="ml-2"
                    >
                      {assoc.ailment_category}
                    </Badge>
                  </>
                ),
              },
              {
                key: 'part',
                header: 'Plant Part',
                render: (assoc) => (
                  <span className="capitalize text-earth-400 text-xs">
                    {assoc.part_type?.replace('_', ' ') || '-'}
                  </span>
                ),
              },
              {
                key: 'preparation',
                header: 'Preparation',
                render: (assoc) => (
                  <span className="text-earth-400 text-xs">{assoc.preparation_name || '-'}</span>
                ),
              },
              {
                key: 'evidence',
                header: 'Evidence',
                badge: true,
                render: (assoc) => (
                  <Badge variant={assoc.evidence_level as BadgeVariant}>
                    {assoc.evidence_level}
                  </Badge>
                ),
              },
              {
                key: 'dosage',
                header: 'Dosage',
                render: (assoc) => (
                  <span className="text-earth-400 text-xs">{assoc.dosage_notes || '-'}</span>
                ),
              },
            ]}
          />
        </DetailSection>

        {/* Active Compounds */}
        {plant.compounds.length > 0 && (
          <DetailSection title="Active Compounds" icon={'⚛'}>
            <ul className="list-none space-y-2">
              {plant.compounds.map((compound) => (
                <li
                  key={compound.id}
                  className="rounded-xl p-3 bg-white/[0.03] border border-white/[0.04]"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-earth-200 font-medium text-sm">{compound.name}</span>
                    <span className="text-xs text-earth-600">{compound.compound_type}</span>
                    {compound.psychoactive === 1 && (
                      <Badge.Entheogenic className="text-[10px]">psychoactive</Badge.Entheogenic>
                    )}
                  </div>
                  <p className="text-xs text-earth-400 mt-1">{compound.pharmacological_action}</p>
                </li>
              ))}
            </ul>
          </DetailSection>
        )}

        {/* What This Plant Teaches */}
        {plant.teachings && (
          <DetailSection.Gold
            title={<span className="text-gradient-gold">What This Plant Teaches</span>}
            icon={'✦'}
            className="lg:col-span-2"
          >
            <p className="text-earth-400 text-xs italic mb-5 pl-10 font-display">
              "Plants don't add to us {'—'} they activate what is already within us."
            </p>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="rounded-xl p-4 bg-white/[0.03] border border-white/[0.04] border-t-2 border-t-amber-400/30">
                <div className="flex items-center gap-2 mb-2">
                  <span aria-hidden="true" className="text-sm text-amber-400/80">{'✦'}</span>
                  <span className="text-[11px] uppercase tracking-[0.12em] font-medium text-amber-400/70">
                    Energetic
                  </span>
                </div>
                <p className="text-earth-300 text-sm leading-relaxed">
                  {plant.teachings.energetic_teaching}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-white/[0.03] border border-white/[0.04] border-t-2 border-t-blue-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <span aria-hidden="true" className="text-sm text-blue-500/80">{'☉'}</span>
                  <span className="text-[11px] uppercase tracking-[0.12em] font-medium text-blue-500/70">
                    Mental
                  </span>
                </div>
                <p className="text-earth-300 text-sm leading-relaxed">
                  {plant.teachings.mental_teaching}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-white/[0.03] border border-white/[0.04] border-t-2 border-t-botanical-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <span aria-hidden="true" className="text-sm text-botanical-500/80">{'☘'}</span>
                  <span className="text-[11px] uppercase tracking-[0.12em] font-medium text-botanical-500/70">
                    Physical
                  </span>
                </div>
                <p className="text-earth-300 text-sm leading-relaxed">
                  {plant.teachings.physical_teaching}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-white/[0.03] border border-white/[0.04] border-t-2 border-t-purple-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <span aria-hidden="true" className="text-sm text-purple-500/80">{'✧'}</span>
                  <span className="text-[11px] uppercase tracking-[0.12em] font-medium text-purple-500/70">
                    Spiritual
                  </span>
                </div>
                <p className="text-earth-300 text-sm leading-relaxed">
                  {plant.teachings.spiritual_teaching}
                </p>
              </div>
            </div>

            {/* Activation Principle */}
            <div className="rounded-xl p-4 bg-gradient-to-br from-amber-400/[0.06] to-purple-500/[0.04] border border-amber-400/10">
              <div className="flex items-center gap-2 mb-2">
                <span aria-hidden="true" className="text-xs text-amber-400/70">{'✶'}</span>
                <span className="text-[11px] uppercase tracking-[0.15em] font-semibold text-gradient-gold">
                  Activation Principle
                </span>
              </div>
              <p className="text-earth-200 text-sm leading-relaxed font-display italic">
                {plant.teachings.activation_principle}
              </p>
            </div>
          </DetailSection.Gold>
        )}

        {/* Living Presence — The Gift of Proximity */}
        {plant.presenceEnergetics && (
          <DetailSection.Teal
            title={
              <span className="bg-gradient-to-br from-teal-300 to-slate-400 bg-clip-text text-transparent">
                Living Presence
              </span>
            }
            icon={'✴'}
            className="lg:col-span-2"
          >
            <p className="text-earth-400 text-xs italic mb-5 pl-10 font-display">
              When we live with plants, their field becomes part of ours {'—'} no consumption needed.
            </p>

            <div className="grid grid-cols-3 gap-3 mb-3">
              <div className="rounded-xl p-4 bg-black/20 border border-white/[0.04] border-t-2 border-t-teal-300/30">
                <div className="flex items-center gap-2 mb-2">
                  <span aria-hidden="true" className="text-sm">{'🏠'}</span>
                  <span className="text-[11px] uppercase tracking-[0.12em] font-medium text-teal-300/70">
                    Home Placement
                  </span>
                </div>
                <p className="text-earth-300 text-sm leading-relaxed">
                  {plant.presenceEnergetics.home_placement}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-black/20 border border-white/[0.04] border-t-2 border-t-violet-400/30">
                <div className="flex items-center gap-2 mb-2">
                  <span aria-hidden="true" className="text-sm text-violet-400/80">{'◉'}</span>
                  <span className="text-[11px] uppercase tracking-[0.12em] font-medium text-violet-400/70">
                    Field Interaction
                  </span>
                </div>
                <p className="text-earth-300 text-sm leading-relaxed">
                  {plant.presenceEnergetics.field_interaction}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-black/20 border border-white/[0.04] border-t-2 border-t-amber-400/30">
                <div className="flex items-center gap-2 mb-2">
                  <span aria-hidden="true" className="text-sm text-amber-400/80">{'✦'}</span>
                  <span className="text-[11px] uppercase tracking-[0.12em] font-medium text-amber-400/70">
                    Energetic Gift
                  </span>
                </div>
                <p className="text-earth-300 text-sm leading-relaxed">
                  {plant.presenceEnergetics.energetic_gift}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl p-4 bg-black/20 border border-white/[0.04] border-t-2 border-t-pink-400/30">
                <div className="flex items-center gap-2 mb-2">
                  <span aria-hidden="true" className="text-sm">{'🧘'}</span>
                  <span className="text-[11px] uppercase tracking-[0.12em] font-medium text-pink-400/70">
                    Presence Practice
                  </span>
                </div>
                <p className="text-earth-300 text-sm leading-relaxed">
                  {plant.presenceEnergetics.presence_practice}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-black/20 border border-white/[0.04] border-t-2 border-t-slate-400/30">
                <div className="flex items-center gap-2 mb-2">
                  <span aria-hidden="true" className="text-sm text-slate-400/80">{'✧'}</span>
                  <span className="text-[11px] uppercase tracking-[0.12em] font-medium text-slate-400/70">
                    Spatial Influence
                  </span>
                </div>
                <p className="text-earth-300 text-sm leading-relaxed">
                  {plant.presenceEnergetics.spatial_influence}
                </p>
              </div>
            </div>
          </DetailSection.Teal>
        )}

        {/* Contraindications */}
        {plant.contraindications && plant.contraindications.length > 0 && (
          <DetailSection.Danger title="Contraindications" icon={'⛔'} className="lg:col-span-2">
            <RecordTable
              rows={plant.contraindications}
              rowKey={(ci) => ci.id}
              rowHref={(ci) => `/ailments/${ci.ailment_id}`}
              rowLabel={(ci) => ci.ailment_name}
              caption={`Conditions in which ${plant.common_name} is contraindicated`}
              columns={[
                {
                  key: 'condition',
                  header: 'Condition',
                  primary: true,
                  render: (ci) => <span className="text-earth-200">{ci.ailment_name}</span>,
                },
                {
                  key: 'severity',
                  header: 'Severity',
                  badge: true,
                  render: (ci) => (
                    <Badge variant={`severity-${ci.severity}`}>{ci.severity}</Badge>
                  ),
                },
                {
                  key: 'reason',
                  header: 'Reason',
                  render: (ci) => (
                    <span className="text-earth-400 text-xs">{ci.reason || '-'}</span>
                  ),
                },
                {
                  key: 'notes',
                  header: 'Notes',
                  render: (ci) => (
                    <span className="text-earth-500 text-xs italic">{ci.notes || '-'}</span>
                  ),
                },
              ]}
            />
          </DetailSection.Danger>
        )}

        {/* Safety */}
        {plant.safety_notes && (
          <DetailSection.Caution title="Safety Notes" icon={'⚠'}>
            <p className="text-earth-300 text-sm leading-relaxed">{plant.safety_notes}</p>
          </DetailSection.Caution>
        )}
      </div>
    </div>
  )
}
