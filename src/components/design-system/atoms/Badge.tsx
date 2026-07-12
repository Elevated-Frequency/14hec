import type { ReactNode } from 'react'

/**
 * Badge variants are organized by *semantic role*, not just color
 * (Charter Rule #7). Adding a new badge means picking a role; ad-hoc
 * one-off color combinations do not enter the system.
 *
 * - Category — the conventional/entheogenic/both axis on plants.
 * - Element — fire / water / air / earth.
 * - Domain — heart / mind / body / spirit (HMBS).
 * - Evidence — clinical / traditional / ethnobotanical / anecdotal.
 * - Severity — high / moderate / low (contraindications). Keys are
 *   prefixed (`severity-high`) so dynamic call sites read
 *   `<Badge variant={`severity-${ci.severity}`}>`.
 * - Body-system category — organ / system / tissue / gland / structure.
 * - Relevance — how strongly an ailment maps to a body system. Prefixed
 *   (`relevance-primary`) because the bare data values are generic words.
 * - Correspondence — the tradition behind a plant/food correspondence.
 *   Prefixed (`correspondence-tcm`) and keyed by the underscore data
 *   values; note `correspondence-clinical` (blue) is a different role
 *   than evidence `clinical` (green).
 * - Neutral — a chip whose meaning is "label", not a colored semantic
 *   role: zodiac modality, seasonal themes. `muted` is its receded
 *   companion for the de-emphasized tail of an ordinal scale (e.g. an
 *   HMBS tertiary strength next to a neutral secondary). Reach for
 *   neutral only after confirming no semantic role fits.
 * - Absorption — how fast a preparation method absorbs. Prefixed
 *   (`absorption-fast`); the data values are free text ("Very Fast
 *   (lungs)"), so call sites bucket into very-fast / fast / moderate /
 *   slow before picking the variant.
 */
export type BadgeVariant =
  | 'conventional'
  | 'entheogenic'
  | 'both'
  | 'fire'
  | 'water'
  | 'air'
  | 'earth'
  | 'heart'
  | 'mind'
  | 'body'
  | 'spirit'
  | 'clinical'
  | 'traditional'
  | 'ethnobotanical'
  | 'anecdotal'
  | 'severity-high'
  | 'severity-moderate'
  | 'severity-low'
  | 'organ'
  | 'system'
  | 'tissue'
  | 'gland'
  | 'structure'
  | 'relevance-primary'
  | 'relevance-secondary'
  | 'relevance-associated'
  | 'correspondence-doctrine_of_signatures'
  | 'correspondence-traditional_herbalism'
  | 'correspondence-nutritional'
  | 'correspondence-tcm'
  | 'correspondence-ayurvedic'
  | 'correspondence-clinical'
  | 'neutral'
  | 'muted'
  | 'absorption-very-fast'
  | 'absorption-fast'
  | 'absorption-moderate'
  | 'absorption-slow'

export interface BadgeProps {
  variant?: BadgeVariant
  className?: string
  children: ReactNode
}

type VariantBadgeProps = Omit<BadgeProps, 'variant'>

const baseClass =
  'inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium tracking-wide ring-1 ring-inset'

const variantClass: Record<BadgeVariant, string> = {
  // Category
  conventional: 'bg-botanical-500/10 text-botanical-300 ring-botanical-500/20',
  entheogenic: 'bg-celestial-500/10 text-celestial-300 ring-celestial-500/20',
  both: 'bg-gradient-to-br from-botanical-500/10 to-celestial-500/10 text-earth-200 ring-earth-500/20',
  // Element
  fire: 'bg-red-500/10 text-red-300 ring-red-500/20',
  water: 'bg-blue-500/10 text-blue-300 ring-blue-500/20',
  air: 'bg-yellow-500/10 text-yellow-300 ring-yellow-500/20',
  earth: 'bg-green-500/10 text-green-300 ring-green-500/20',
  // Domain (HMBS)
  heart: 'bg-rose-500/10 text-rose-300 ring-rose-500/20',
  mind: 'bg-blue-500/10 text-blue-300 ring-blue-500/20',
  body: 'bg-green-500/10 text-green-300 ring-green-500/20',
  spirit: 'bg-purple-500/10 text-purple-300 ring-purple-500/20',
  // Evidence
  clinical: 'bg-green-500/10 text-green-300 ring-green-500/20',
  traditional: 'bg-amber-500/10 text-amber-300 ring-amber-500/20',
  ethnobotanical: 'bg-purple-500/10 text-purple-300 ring-purple-500/20',
  anecdotal: 'bg-earth-700/30 text-earth-400 ring-earth-600/20',
  // Severity
  'severity-high': 'bg-red-500/10 text-red-300 ring-red-500/20',
  'severity-moderate': 'bg-amber-500/10 text-amber-300 ring-amber-500/20',
  'severity-low': 'bg-yellow-500/10 text-yellow-300 ring-yellow-500/20',
  // Body-system category
  organ: 'bg-rose-500/10 text-rose-300 ring-rose-500/20',
  system: 'bg-blue-500/10 text-blue-300 ring-blue-500/20',
  tissue: 'bg-amber-500/10 text-amber-300 ring-amber-500/20',
  gland: 'bg-purple-500/10 text-purple-300 ring-purple-500/20',
  structure: 'bg-green-500/10 text-green-300 ring-green-500/20',
  // Relevance
  'relevance-primary': 'bg-green-500/10 text-green-300 ring-green-500/20',
  'relevance-secondary': 'bg-amber-500/10 text-amber-300 ring-amber-500/20',
  'relevance-associated': 'bg-blue-500/10 text-blue-300 ring-blue-500/20',
  // Correspondence
  'correspondence-doctrine_of_signatures': 'bg-amber-500/10 text-amber-300 ring-amber-500/20',
  'correspondence-traditional_herbalism': 'bg-green-500/10 text-green-300 ring-green-500/20',
  'correspondence-nutritional': 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/20',
  'correspondence-tcm': 'bg-red-500/10 text-red-300 ring-red-500/20',
  'correspondence-ayurvedic': 'bg-orange-500/10 text-orange-300 ring-orange-500/20',
  'correspondence-clinical': 'bg-blue-500/10 text-blue-300 ring-blue-500/20',
  // Neutral
  neutral: 'bg-earth-800/50 text-earth-300 ring-earth-600/20',
  muted: 'bg-earth-800/30 text-earth-500 ring-earth-700/20',
  // Absorption — two green tiers at the top: very fast reads brighter
  // than fast so the lungs/sublingual distinction survives in tables.
  'absorption-very-fast': 'bg-green-500/10 text-green-300 ring-green-500/20',
  'absorption-fast': 'bg-green-500/8 text-green-400 ring-green-500/15',
  'absorption-moderate': 'bg-amber-500/10 text-amber-300 ring-amber-500/20',
  'absorption-slow': 'bg-earth-700/20 text-earth-400 ring-earth-600/20',
}

/**
 * Standard badge atom. Compound subcomponents express variants per
 * Charter Rule #3:
 *
 *   <Badge.Conventional>conventional</Badge.Conventional>
 *   <Badge.Heart>heart</Badge.Heart>
 *   <Badge.Clinical>clinical</Badge.Clinical>
 *
 * Pass `variant` directly only when the variant is genuinely dynamic
 * (e.g., driven by data: `<Badge variant={item.category}>{item.category}</Badge>`).
 */
function Badge({ variant = 'conventional', className, children }: BadgeProps) {
  const classes = `${baseClass} ${variantClass[variant]}${className ? ` ${className}` : ''}`
  return <span className={classes}>{children}</span>
}

const Conventional = (props: VariantBadgeProps) => <Badge {...props} variant="conventional" />
Conventional.displayName = 'Badge.Conventional'

const Entheogenic = (props: VariantBadgeProps) => <Badge {...props} variant="entheogenic" />
Entheogenic.displayName = 'Badge.Entheogenic'

const Both = (props: VariantBadgeProps) => <Badge {...props} variant="both" />
Both.displayName = 'Badge.Both'

const Fire = (props: VariantBadgeProps) => <Badge {...props} variant="fire" />
Fire.displayName = 'Badge.Fire'

const Water = (props: VariantBadgeProps) => <Badge {...props} variant="water" />
Water.displayName = 'Badge.Water'

const Air = (props: VariantBadgeProps) => <Badge {...props} variant="air" />
Air.displayName = 'Badge.Air'

const EarthEl = (props: VariantBadgeProps) => <Badge {...props} variant="earth" />
EarthEl.displayName = 'Badge.Earth'

const Heart = (props: VariantBadgeProps) => <Badge {...props} variant="heart" />
Heart.displayName = 'Badge.Heart'

const Mind = (props: VariantBadgeProps) => <Badge {...props} variant="mind" />
Mind.displayName = 'Badge.Mind'

const Body = (props: VariantBadgeProps) => <Badge {...props} variant="body" />
Body.displayName = 'Badge.Body'

const Spirit = (props: VariantBadgeProps) => <Badge {...props} variant="spirit" />
Spirit.displayName = 'Badge.Spirit'

const Clinical = (props: VariantBadgeProps) => <Badge {...props} variant="clinical" />
Clinical.displayName = 'Badge.Clinical'

const Traditional = (props: VariantBadgeProps) => <Badge {...props} variant="traditional" />
Traditional.displayName = 'Badge.Traditional'

const Ethnobotanical = (props: VariantBadgeProps) => <Badge {...props} variant="ethnobotanical" />
Ethnobotanical.displayName = 'Badge.Ethnobotanical'

const Anecdotal = (props: VariantBadgeProps) => <Badge {...props} variant="anecdotal" />
Anecdotal.displayName = 'Badge.Anecdotal'

const SeverityHigh = (props: VariantBadgeProps) => <Badge {...props} variant="severity-high" />
SeverityHigh.displayName = 'Badge.SeverityHigh'

const SeverityModerate = (props: VariantBadgeProps) => <Badge {...props} variant="severity-moderate" />
SeverityModerate.displayName = 'Badge.SeverityModerate'

const SeverityLow = (props: VariantBadgeProps) => <Badge {...props} variant="severity-low" />
SeverityLow.displayName = 'Badge.SeverityLow'

const Neutral = (props: VariantBadgeProps) => <Badge {...props} variant="neutral" />
Neutral.displayName = 'Badge.Neutral'

const Muted = (props: VariantBadgeProps) => <Badge {...props} variant="muted" />
Muted.displayName = 'Badge.Muted'

export default Object.assign(Badge, {
  Conventional,
  Entheogenic,
  Both,
  Fire,
  Water,
  Air,
  Earth: EarthEl,
  Heart,
  Mind,
  Body,
  Spirit,
  Clinical,
  Traditional,
  Ethnobotanical,
  Anecdotal,
  SeverityHigh,
  SeverityModerate,
  SeverityLow,
  Neutral,
  Muted,
})
