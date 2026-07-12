import { useState, useEffect, useMemo } from 'react'
import { api } from '@/data/api'
import type {
  Ailment,
  ZodiacSign,
  PlanetData,
  Preparation,
  CrossRefResult,
  ContraindicationResult,
} from '../../types'
import Button from '@/components/design-system/atoms/Button'
import Type from '@/components/design-system/atoms/Type'
import Select, { type SelectOption } from '@/components/design-system/atoms/Select'
import {
  computeAvailableOptions,
  validateSelections,
  EMPTY_SELECTIONS,
  type CrossRefDataset,
  type CrossRefSelections,
} from './crossref-engine'
import CrossReferenceResults from './CrossReferenceResults'

const ALL_PARTS: SelectOption[] = [
  { value: 'root', label: 'Root' },
  { value: 'bark', label: 'Bark' },
  { value: 'stem', label: 'Stem' },
  { value: 'leaf', label: 'Leaf' },
  { value: 'flower', label: 'Flower' },
  { value: 'seed_fruit', label: 'Seed / Fruit' },
  { value: 'resin_sap', label: 'Resin / Sap' },
  { value: 'fungal_body', label: 'Fungal Body' },
  { value: 'whole', label: 'Whole' },
]

const EMPTY_DATASET: CrossRefDataset = {
  rows: [],
  plantZodiac: [],
  plantPlanet: [],
}

export default function CrossReference() {
  const [ailments, setAilments] = useState<Ailment[]>([])
  const [signs, setSigns] = useState<ZodiacSign[]>([])
  const [planets, setPlanets] = useState<PlanetData[]>([])
  const [preparations, setPreparations] = useState<Preparation[]>([])
  const [dataset, setDataset] = useState<CrossRefDataset>(EMPTY_DATASET)

  const [selections, setSelections] = useState<CrossRefSelections>(EMPTY_SELECTIONS)
  const [results, setResults] = useState<CrossRefResult[]>([])
  const [avoidResults, setAvoidResults] = useState<ContraindicationResult[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    Promise.all([
      api.getAilments(),
      api.getZodiacSigns(),
      api.getPlanets(),
      api.getPreparations(),
      api.getCrossRefDataset(),
    ]).then(([a, z, p, pr, ds]) => {
      setAilments(a)
      setSigns(z)
      setPlanets(p)
      setPreparations(pr)
      setDataset(ds)
    })
  }, [])

  // ── Engine ──────────────────────────────────────────────
  const available = useMemo(
    () => computeAvailableOptions(dataset, selections),
    [dataset, selections],
  )

  function updateSelection<K extends keyof CrossRefSelections>(
    key: K,
    value: CrossRefSelections[K],
  ) {
    setSelections((prev) => {
      const next = { ...prev, [key]: value }
      const nextAvailable = computeAvailableOptions(dataset, next)
      return validateSelections(nextAvailable, next)
    })
  }

  // ── Filtered option lists ──────────────────────────────
  const ailmentOptions = useMemo<SelectOption[]>(
    () => [
      { value: '', label: 'Any ailment' },
      ...ailments.map((a) => ({
        value: String(a.id),
        label: a.name,
        disabled: !available.ailment.has(a.id),
      })),
    ],
    [ailments, available],
  )

  const signOptions = useMemo<SelectOption[]>(
    () => [
      { value: '', label: 'Any sign' },
      ...signs.map((s) => ({
        value: String(s.id),
        label: `${s.symbol} ${s.name}`,
        disabled: !available.zodiac.has(s.id),
      })),
    ],
    [signs, available],
  )

  const planetOptions = useMemo<SelectOption[]>(
    () => [
      { value: '', label: 'Any planet' },
      ...planets.map((p) => ({
        value: String(p.id),
        label: `${p.symbol} ${p.name}`,
        disabled: !available.planet.has(p.id),
      })),
    ],
    [planets, available],
  )

  const partOptions = useMemo<SelectOption[]>(
    () => [
      { value: '', label: 'Any part' },
      ...ALL_PARTS.map((opt) => ({
        ...opt,
        disabled: !available.part.has(opt.value),
      })),
    ],
    [available],
  )

  const prepOptions = useMemo<SelectOption[]>(
    () => [
      { value: '', label: 'Any method' },
      ...preparations.map((p) => ({
        value: String(p.id),
        label: p.name,
        disabled: !available.preparation.has(p.id),
      })),
    ],
    [preparations, available],
  )

  // ── Adapters: engine ↔ Select strings ──────────────────
  const toStr = (v: number | string | null) => (v === null ? '' : String(v))
  const toNum = (s: string) => (s === '' ? null : Number(s))
  const toNullableStr = (s: string) => (s === '' ? null : s)

  // ── Query ──────────────────────────────────────────────
  const runQuery = async () => {
    const params: Record<string, string | number> = {}
    if (selections.ailment !== null) params.ailmentId = selections.ailment
    if (selections.zodiac !== null) params.zodiacSignId = selections.zodiac
    if (selections.planet !== null) params.planetId = String(selections.planet)
    if (selections.part !== null) params.plantPart = selections.part
    if (selections.preparation !== null) params.preparationId = selections.preparation

    const contraindicationParams: Record<string, string | number> = {}
    if (selections.ailment !== null) contraindicationParams.ailmentId = selections.ailment
    if (selections.zodiac !== null) contraindicationParams.zodiacSignId = selections.zodiac
    if (selections.planet !== null) contraindicationParams.planetId = String(selections.planet)

    setPending(true)
    try {
      const [recResults, avoidRes] = await Promise.all([
        api.crossReference(params),
        api.crossReferenceContraindications(contraindicationParams),
      ])
      setResults(recResults)
      setAvoidResults(avoidRes)
      setHasSearched(true)
    } finally {
      setPending(false)
    }
  }

  const clearAll = () => {
    setSelections(EMPTY_SELECTIONS)
    setResults([])
    setAvoidResults([])
    setHasSearched(false)
  }

  const hasAnyFilter =
    selections.ailment !== null ||
    selections.zodiac !== null ||
    selections.planet !== null ||
    selections.part !== null ||
    selections.preparation !== null

  return (
    <div className="animate-fade-in lg:h-full lg:flex">
      {/* Filter sidebar */}
      <aside className="shrink-0 border-b border-white/5 lg:w-[30%] lg:max-w-[360px] lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="p-4 md:p-6 space-y-5">
          <div>
            <Type.PageTitle>Cross-Reference Engine</Type.PageTitle>
            <p className="text-sm text-earth-500 mt-1">
              Enter from any axis to discover plant correspondences
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <Type.SectionLabel as="label" className="block mb-1.5">
                Ailment / Condition
              </Type.SectionLabel>
              <Select
                fullWidth
                label="Ailment"
                options={ailmentOptions}
                value={toStr(selections.ailment)}
                onChange={(v) => updateSelection('ailment', toNum(v))}
                disabled={available.ailment.size === 0}
              />
            </div>

            <div>
              <Type.SectionLabel as="label" className="block mb-1.5">
                Zodiac Sign
              </Type.SectionLabel>
              <Select
                fullWidth
                label="Zodiac sign"
                options={signOptions}
                value={toStr(selections.zodiac)}
                onChange={(v) => updateSelection('zodiac', toNum(v))}
                disabled={available.zodiac.size === 0}
              />
            </div>

            <div>
              <Type.SectionLabel as="label" className="block mb-1.5">
                Ruling Planet
              </Type.SectionLabel>
              <Select
                fullWidth
                label="Planet"
                options={planetOptions}
                value={toStr(selections.planet)}
                onChange={(v) => updateSelection('planet', toNum(v))}
                disabled={available.planet.size === 0}
              />
            </div>

            <div>
              <Type.SectionLabel as="label" className="block mb-1.5">
                Plant Part
              </Type.SectionLabel>
              <Select
                fullWidth
                label="Plant part"
                options={partOptions}
                value={toStr(selections.part)}
                onChange={(v) => updateSelection('part', toNullableStr(v))}
                disabled={available.part.size === 0}
              />
            </div>

            <div>
              <Type.SectionLabel as="label" className="block mb-1.5">
                Preparation Method
              </Type.SectionLabel>
              <Select
                fullWidth
                label="Preparation"
                options={prepOptions}
                value={toStr(selections.preparation)}
                onChange={(v) => updateSelection('preparation', toNum(v))}
                disabled={available.preparation.size === 0}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button.Primary onClick={runQuery} disabled={!hasAnyFilter}>
              Search
            </Button.Primary>
            {hasAnyFilter && (
              <Button.Ghost onClick={clearAll}>Clear all</Button.Ghost>
            )}
          </div>
        </div>
      </aside>

      {/* Results */}
      <section className="flex-1 lg:overflow-y-auto p-4 md:p-6">
        <CrossReferenceResults
          results={results}
          avoidResults={avoidResults}
          hasSearched={hasSearched}
          pending={pending}
        />
      </section>
    </div>
  )
}
