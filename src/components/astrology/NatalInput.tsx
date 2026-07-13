import { useState, useEffect, useMemo } from 'react'
import { api } from '@/data/api'
import type { ZodiacSign } from '../../types'
import Button from '@/components/design-system/atoms/Button'
import Type from '@/components/design-system/atoms/Type'
import Select, { type SelectOption } from '@/components/design-system/atoms/Select'
import {
  computeAvailableSigns,
  validateSelections,
  EMPTY_SELECTIONS,
  type NatalDataset,
  type NatalSelections,
} from './natal-engine'
import { computePlacements } from './natal-chart-calc'
import { useSubmission } from '@/components/design-system/hooks/useSubmission'
import NatalChartResults, {
  type NatalRole,
  type PersonalizedResult,
} from './NatalChartResults'

const ROLE_CONFIG: Record<NatalRole, { color: string; icon: string; label: string }> = {
  Sun: { color: 'text-amber-400', icon: '☉', label: 'Sun Sign (Vitality)' },
  Moon: { color: 'text-blue-300', icon: '☽', label: 'Moon Sign (Emotions)' },
  Rising: { color: 'text-rose-300', icon: '↑', label: 'Rising Sign (Body)' },
}

const EMPTY_DATASET: NatalDataset = { signsWithPlants: new Set() }

async function generatePlantMap(
  placements: NatalSelections,
): Promise<PersonalizedResult[]> {
  const roles: { signId: number | null; role: NatalRole }[] = [
    { signId: placements.sun, role: 'Sun' },
    { signId: placements.moon, role: 'Moon' },
    { signId: placements.rising, role: 'Rising' },
  ]

  const results: PersonalizedResult[] = []
  for (const { signId, role } of roles) {
    if (signId === null) continue
    const detail = await api.getZodiacSignById(signId)
    if (detail) {
      results.push({ sign: detail, role, plants: detail.plants ?? [] })
    }
  }
  return results
}

type InputMode = 'birth-data' | 'manual'


const inputClass =
  'w-full appearance-none rounded-xl bg-earth-900/50 backdrop-blur-md ' +
  'border border-white/[0.08] hover:border-white/[0.14] ' +
  'px-3 py-2.5 text-sm text-earth-300 ' +
  'focus:outline-none ' +
  'focus-visible:border-botanical-400 ' +
  'focus-visible:ring-2 focus-visible:ring-botanical-400/40 ' +
  'transition-colors duration-150'

export default function NatalInput() {
  const [signs, setSigns] = useState<ZodiacSign[]>([])
  const [dataset, setDataset] = useState<NatalDataset>(EMPTY_DATASET)
  const [selections, setSelections] = useState<NatalSelections>(EMPTY_SELECTIONS)
  const plantMap = useSubmission(generatePlantMap)

  const [mode, setMode] = useState<InputMode>('birth-data')
  const [birthDate, setBirthDate] = useState('')
  const [birthTime, setBirthTime] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [calcError, setCalcError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([api.getZodiacSigns(), api.getNatalDataset()]).then(
      ([s, ds]) => {
        setSigns(s)
        setDataset(ds)
      },
    )
  }, [])

  const available = useMemo(() => computeAvailableSigns(dataset), [dataset])

  function updateSelection(key: keyof NatalSelections, value: number | null) {
    setSelections((prev) => {
      const next = { ...prev, [key]: value }
      return validateSelections(available, next)
    })
  }

  const signOptions = useMemo<SelectOption[]>(
    () => [
      { value: '', label: 'Select sign…' },
      ...signs.map((s) => ({
        value: String(s.id),
        label: `${s.symbol} ${s.name}`,
        disabled: !available.has(s.id),
      })),
    ],
    [signs, available],
  )

  const toStr = (v: number | null) => (v === null ? '' : String(v))
  const toNum = (s: string) => (s === '' ? null : Number(s))

  const validateAndComputePlacements = () => {
    setCalcError(null)
    if (!birthDate || !birthTime) {
      setCalcError('Date and time are required.')
      return null
    }
    const lat = parseFloat(latitude)
    const lng = parseFloat(longitude)
    if (isNaN(lat) || lat < -90 || lat > 90) {
      setCalcError('Latitude must be between -90 and 90.')
      return null
    }
    if (isNaN(lng) || lng < -180 || lng > 180) {
      setCalcError('Longitude must be between -180 and 180.')
      return null
    }
    const date = new Date(`${birthDate}T${birthTime}:00`)
    if (isNaN(date.getTime())) {
      setCalcError('Invalid date or time.')
      return null
    }
    return computePlacements(date, lat, lng)
  }

  const generateMap = () => {
    let placements = selections

    if (mode === 'birth-data') {
      const computed = validateAndComputePlacements()
      if (!computed) return
      placements = computed
      setSelections(computed)
    }

    void plantMap.submit(placements)
  }

  const clearAll = () => {
    setSelections(EMPTY_SELECTIONS)
    plantMap.reset()
    setCalcError(null)
  }

  const hasAnySelection =
    selections.sun !== null ||
    selections.moon !== null ||
    selections.rising !== null

  const birthDataComplete =
    birthDate !== '' &&
    birthTime !== '' &&
    latitude !== '' &&
    longitude !== ''

  const canGenerate = mode === 'birth-data' ? birthDataComplete : hasAnySelection

  return (
    <div className="animate-fade-in lg:h-full lg:flex">
      {/* Filter sidebar */}
      <aside className="shrink-0 border-b border-white/5 lg:w-[30%] lg:max-w-[360px] lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="p-4 md:p-6 space-y-5">
          <div>
            <Type.PageTitle>Astro-Botanical Chart</Type.PageTitle>
            <p className="text-sm text-earth-500 mt-1">
              Generate a personalized plant map from your natal placements
            </p>
          </div>

          {/* Mode toggle */}
          <div
            className="inline-flex rounded-xl p-0.5 bg-earth-900/60 border border-white/[0.06]"
            role="radiogroup"
            aria-label="Input method"
          >
            {([
              { value: 'birth-data' as const, label: 'Birth Data' },
              { value: 'manual' as const, label: 'Manual' },
            ]).map((opt) => (
              <button
                key={opt.value}
                role="radio"
                aria-checked={mode === opt.value}
                onClick={() => setMode(opt.value)}
                className={
                  'px-4 py-1.5 text-xs font-medium rounded-[10px] transition-colors duration-150 ' +
                  (mode === opt.value
                    ? 'bg-celestial-500/20 text-celestial-300'
                    : 'text-earth-500 hover:text-earth-300')
                }
              >
                {opt.label}
              </button>
            ))}
          </div>

          {mode === 'birth-data' ? (
            <div className="space-y-3">
              <p className="text-xs text-earth-500 leading-relaxed">
                Your Sun, Moon, and Rising signs are determined by the positions
                of celestial bodies at your exact time and place of birth. The
                Sun moves through each sign monthly, the Moon every 2–3 days,
                and the Rising sign changes roughly every 2 hours based on your
                location.
              </p>

              <label className="block">
                <Type.SectionLabel as="span" className="block mb-1.5">
                  Birth Date
                </Type.SectionLabel>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="block">
                <Type.SectionLabel as="span" className="block mb-1.5">
                  Birth Time
                </Type.SectionLabel>
                <input
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className={inputClass}
                />
              </label>

              <p className="text-xs text-earth-600 leading-relaxed">
                To find your birth coordinates, drop a pin on your birthplace
                in Google Maps — the latitude and longitude appear in the
                info card or the URL.
              </p>

              <label className="block">
                <Type.SectionLabel as="span" className="block mb-1.5">
                  Latitude
                </Type.SectionLabel>
                <input
                  type="number"
                  placeholder="e.g. 40.71"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  step="any"
                  min={-90}
                  max={90}
                  className={inputClass}
                />
              </label>

              <label className="block">
                <Type.SectionLabel as="span" className="block mb-1.5">
                  Longitude
                </Type.SectionLabel>
                <input
                  type="number"
                  placeholder="e.g. -74.01"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  step="any"
                  min={-180}
                  max={180}
                  className={inputClass}
                />
              </label>

              {calcError && (
                <p className="text-xs text-red-400" role="alert">
                  {calcError}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {(['sun', 'moon', 'rising'] as const).map((key) => {
                const role = key === 'sun' ? 'Sun' : key === 'moon' ? 'Moon' : 'Rising'
                const config = ROLE_CONFIG[role]
                return (
                  <div key={key}>
                    {/* The tint lives on an inner span so SectionLabel's
                        baked earth-300 can't contest it by stylesheet order. */}
                    <Type.SectionLabel as="label" className="block mb-1.5">
                      <span className={config.color}>
                        <span className="mr-1" aria-hidden="true">
                          {config.icon}
                        </span>
                        {config.label}
                      </span>
                    </Type.SectionLabel>
                    <Select
                      fullWidth
                      label={config.label}
                      options={signOptions}
                      value={toStr(selections[key])}
                      onChange={(v) => updateSelection(key, toNum(v))}
                    />
                  </div>
                )
              })}
            </div>
          )}

          <div className="flex gap-2">
            <Button.Celestial onClick={generateMap} disabled={!canGenerate}>
              Generate Plant Map
            </Button.Celestial>
            {(hasAnySelection || birthDataComplete) && (
              <Button.Ghost onClick={clearAll}>Clear</Button.Ghost>
            )}
          </div>
        </div>
      </aside>

      {/* Results panel */}
      <section className="min-w-0 flex-1 overflow-y-auto">
        <div className="p-4 md:p-6">
          <NatalChartResults resource={plantMap.resource} onRetry={plantMap.retry} />
        </div>
      </section>
    </div>
  )
}
