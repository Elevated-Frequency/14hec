import type { ComponentType } from 'react'
import { Section, Subsection } from '../primitives'
import Button from '../atoms/Button'
import Badge, { type BadgeVariant } from '../atoms/Badge'
import Skeleton from '../atoms/Skeleton'
import { Icon, type IconProps } from '../atoms/Icon'
import { ZodiacSymbol } from '../atoms/ZodiacSymbol'

// Data-driven badge roles: the keys mirror the seed-data values, so call
// sites build the variant from the record (e.g. `severity-${ci.severity}`).
const bodySystemCategoryVariants: BadgeVariant[] = [
  'organ',
  'system',
  'tissue',
  'gland',
  'structure',
]
const relevanceVariants: BadgeVariant[] = [
  'relevance-primary',
  'relevance-secondary',
  'relevance-associated',
]
const correspondenceVariants: BadgeVariant[] = [
  'correspondence-doctrine_of_signatures',
  'correspondence-traditional_herbalism',
  'correspondence-nutritional',
  'correspondence-tcm',
  'correspondence-ayurvedic',
  'correspondence-clinical',
]

type IconEntry = { name: string; component: ComponentType<IconProps> }
type IconGroup = { label: string; entries: IconEntry[] }

const iconGroups: IconGroup[] = [
  {
    label: 'Botanical / domain',
    entries: [
      { name: 'Shamrock', component: Icon.Shamrock },
      { name: 'Aesculapius', component: Icon.Aesculapius },
      { name: 'Heart', component: Icon.Heart },
      { name: 'HeartExclamation', component: Icon.HeartExclamation },
      { name: 'Atom', component: Icon.Atom },
      { name: 'Ankh', component: Icon.Ankh },
      { name: 'PalmBranch', component: Icon.PalmBranch },
      { name: 'Lotus', component: Icon.Lotus },
    ],
  },
  {
    label: 'Celestial bodies',
    entries: [
      { name: 'Sun', component: Icon.Sun },
      { name: 'Moon', component: Icon.Moon },
      { name: 'Mercury', component: Icon.Mercury },
      { name: 'Venus', component: Icon.Venus },
      { name: 'Mars', component: Icon.Mars },
      { name: 'Jupiter', component: Icon.Jupiter },
      { name: 'Saturn', component: Icon.Saturn },
      { name: 'Uranus', component: Icon.Uranus },
      { name: 'Neptune', component: Icon.Neptune },
      { name: 'Pluto', component: Icon.Pluto },
      { name: 'Comet', component: Icon.Comet },
    ],
  },
  {
    label: 'Zodiac signs',
    entries: [
      { name: 'Aries', component: ZodiacSymbol.Aries },
      { name: 'Taurus', component: ZodiacSymbol.Taurus },
      { name: 'Gemini', component: ZodiacSymbol.Gemini },
      { name: 'Cancer', component: ZodiacSymbol.Cancer },
      { name: 'Leo', component: ZodiacSymbol.Leo },
      { name: 'Virgo', component: ZodiacSymbol.Virgo },
      { name: 'Libra', component: ZodiacSymbol.Libra },
      { name: 'Scorpio', component: ZodiacSymbol.Scorpio },
      { name: 'Sagittarius', component: ZodiacSymbol.Sagittarius },
      { name: 'Capricorn', component: ZodiacSymbol.Capricorn },
      { name: 'Aquarius', component: ZodiacSymbol.Aquarius },
      { name: 'Pisces', component: ZodiacSymbol.Pisces },
    ],
  },
  {
    label: 'Stars / decorative',
    entries: [
      { name: 'Star', component: Icon.Star },
      { name: 'StarFourPoint', component: Icon.StarFourPoint },
      { name: 'StarFourPointOutline', component: Icon.StarFourPointOutline },
      { name: 'StarSixPoint', component: Icon.StarSixPoint },
      { name: 'StarEightPoint', component: Icon.StarEightPoint },
      { name: 'StarPinwheel', component: Icon.StarPinwheel },
      { name: 'Sparkles', component: Icon.Sparkles },
      { name: 'Snowflake', component: Icon.Snowflake },
      { name: 'Florette', component: Icon.Florette },
      { name: 'FloretteOutlined', component: Icon.FloretteOutlined },
    ],
  },
  {
    label: 'Emblems / objects',
    entries: [
      { name: 'House', component: Icon.House },
      { name: 'Scales', component: Icon.Scales },
      { name: 'Alembic', component: Icon.Alembic },
      { name: 'Hexagon', component: Icon.Hexagon },
      { name: 'Hourglass', component: Icon.Hourglass },
      { name: 'SquareInSquare', component: Icon.SquareInSquare },
      { name: 'DharmaWheel', component: Icon.DharmaWheel },
      { name: 'Watch', component: Icon.Watch },
      { name: 'Pencil', component: Icon.Pencil },
      { name: 'Infinity', component: Icon.Infinity },
    ],
  },
  {
    label: 'Status / control',
    entries: [
      { name: 'Warning', component: Icon.Warning },
      { name: 'NoEntry', component: Icon.NoEntry },
      { name: 'Check', component: Icon.Check },
      { name: 'MultiplicationX', component: Icon.MultiplicationX },
      { name: 'BallotX', component: Icon.BallotX },
      { name: 'Circle', component: Icon.Circle },
      { name: 'Fisheye', component: Icon.Fisheye },
      { name: 'CircledBullet', component: Icon.CircledBullet },
      { name: 'TriangleRight', component: Icon.TriangleRight },
    ],
  },
  {
    label: 'Arrows',
    entries: [
      { name: 'ArrowLeft', component: Icon.ArrowLeft },
      { name: 'ArrowRight', component: Icon.ArrowRight },
      { name: 'ArrowUp', component: Icon.ArrowUp },
    ],
  },
]

export default function AtomsSection() {
  return (
    <Section id="atoms" title="Atoms">
      <Subsection title="Button">
        <div className="flex flex-wrap items-center gap-3">
          <Button.Primary onClick={() => alert('Primary clicked')}>
            Primary
          </Button.Primary>
          <Button.Celestial onClick={() => alert('Celestial clicked')}>
            Celestial
          </Button.Celestial>
          <Button.Ghost onClick={() => alert('Ghost clicked')}>
            Ghost
          </Button.Ghost>
          <Button.Primary disabled onClick={() => alert('Disabled clicked')}>
            Disabled
          </Button.Primary>
        </div>
      </Subsection>

      <Subsection title="Badge">
        <p className="text-earth-400 text-xs font-system mb-4 leading-relaxed">
          Chips and badges are grouped by <em>semantic role</em>, not just
          color (Charter Rule #7). Adding a new badge means picking a role;
          ad-hoc one-off color combinations don't enter the system.
        </p>
        <div className="flex flex-col gap-5">
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
              Category
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge.Conventional>conventional</Badge.Conventional>
              <Badge.Entheogenic>entheogenic</Badge.Entheogenic>
              <Badge.Both>both</Badge.Both>
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
              Element
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge.Fire>fire</Badge.Fire>
              <Badge.Water>water</Badge.Water>
              <Badge.Air>air</Badge.Air>
              <Badge.Earth>earth</Badge.Earth>
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
              Domain (HMBS)
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge.Heart>heart</Badge.Heart>
              <Badge.Mind>mind</Badge.Mind>
              <Badge.Body>body</Badge.Body>
              <Badge.Spirit>spirit</Badge.Spirit>
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
              Evidence
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge.Clinical>clinical</Badge.Clinical>
              <Badge.Traditional>traditional</Badge.Traditional>
              <Badge.Ethnobotanical>ethnobotanical</Badge.Ethnobotanical>
              <Badge.Anecdotal>anecdotal</Badge.Anecdotal>
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
              Severity — contraindications
            </div>
            <p className="text-earth-500 text-[11px] font-system mb-2 leading-relaxed">
              Keys are prefixed (<code>severity-high</code>) so a
              contraindication row can build its variant from the record:{' '}
              <code>{'<Badge variant={`severity-${ci.severity}`}>'}</code>.
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge.SeverityHigh>high</Badge.SeverityHigh>
              <Badge.SeverityModerate>moderate</Badge.SeverityModerate>
              <Badge.SeverityLow>low</Badge.SeverityLow>
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
              Body-system category
            </div>
            <div className="flex flex-wrap gap-2">
              {bodySystemCategoryVariants.map((variant) => (
                <Badge key={variant} variant={variant}>
                  {variant}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
              Relevance — ailment-to-body-system strength
            </div>
            <div className="flex flex-wrap gap-2">
              {relevanceVariants.map((variant) => (
                <Badge key={variant} variant={variant}>
                  {variant.replace('relevance-', '')}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
              Neutral — labels without a colored role
            </div>
            <p className="text-earth-500 text-[11px] font-system mb-2 leading-relaxed">
              For chips whose meaning is "label", not a semantic role:
              zodiac modality, seasonal themes. Pick neutral only after
              confirming no role above fits — it is the earned fallback,
              not the easy default. <code>muted</code> is its receded
              companion for the de-emphasized tail of an ordinal scale
              (an HMBS <em>tertiary</em> next to a neutral{' '}
              <em>secondary</em>).
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge.Neutral>cardinal</Badge.Neutral>
              <Badge.Neutral>renewal</Badge.Neutral>
              <Badge.Muted>tertiary</Badge.Muted>
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
              Absorption — preparation absorption speed
            </div>
            <p className="text-earth-500 text-[11px] font-system mb-2 leading-relaxed">
              An ordinal scale (<code>absorption-fast</code>). The data
              values are free text ("Very Fast (lungs)"), so call sites
              bucket into very-fast / fast / moderate / slow before
              picking the variant. The two green tiers keep the
              lungs-vs-sublingual distinction readable in tables.
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="absorption-very-fast">Very Fast (lungs)</Badge>
              <Badge variant="absorption-fast">Fast (sublingual)</Badge>
              <Badge variant="absorption-moderate">Moderate</Badge>
              <Badge variant="absorption-slow">Slow (digestive)</Badge>
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
              Correspondence — tradition behind a plant/food pairing
            </div>
            <p className="text-earth-500 text-[11px] font-system mb-2 leading-relaxed">
              Keyed by the underscore data values
              (<code>correspondence-tcm</code>). Note{' '}
              <code>correspondence-clinical</code> (blue) is a different
              role than evidence <code>clinical</code> (green).
            </p>
            <div className="flex flex-wrap gap-2">
              {correspondenceVariants.map((variant) => (
                <Badge key={variant} variant={variant}>
                  {variant.replace('correspondence-', '').split('_').join(' ')}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Subsection>

      <Subsection title="Skeleton">
        <p className="text-earth-400 text-xs font-system mb-4 leading-relaxed">
          Shimmering loading placeholder — size and radius come from the{' '}
          <code>className</code>. Blocks are <code>aria-hidden</code>;
          wrap a group in an element with <code>role="status"</code> so
          assistive tech hears one loading announcement, not many.
        </p>
        <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
          Blocks — one status wrapper per group
        </div>
        <div role="status" aria-label="Loading" className="max-w-md space-y-3 mb-6">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
          Skeleton.Detail — the standard detail-page loading shape
        </div>
        <p className="text-earth-500 text-[11px] font-system mb-3 leading-relaxed">
          Back-link line, hero block, then a two-column grid of section
          blocks — mirroring the eventual detail layout per the
          empty/loading/error rule. It brings its own{' '}
          <code>role="status"</code> wrapper.
        </p>
        <div className="rounded-xl border border-white/5 bg-earth-900/20 p-4">
          <Skeleton.Detail />
        </div>
      </Subsection>

      <Subsection title="Icon">
        <p className="text-earth-400 text-xs font-system mb-4 leading-relaxed">
          Named icon components. Icons are named after the glyph itself, not
          the role it plays — a "Body" tile picks <code>Icon.Ankh</code> or
          <code>Icon.Shamrock</code>; the library doesn't decide. Today most
          icons render unicode glyphs at a controlled size; <code>Icon.Lotus</code>
          renders inline SVG. Both inherit color from the parent text color.
          Canonical sizes: 16 / 20 / 24.
        </p>
        <div className="flex flex-col gap-6">
          {iconGroups.map((group) => (
            <div key={group.label}>
              <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
                {group.label}
              </div>
              <div className="grid grid-cols-5 gap-3">
                {group.entries.map(({ name, component: IconComponent }) => (
                  <div
                    key={name}
                    className="flex flex-col items-center gap-3 py-5 text-earth-300"
                  >
                    <IconComponent size={48} />
                    <code className="text-[10px] uppercase tracking-[0.18em] text-earth-500 text-center break-all">
                      {name}
                    </code>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-earth-500 mb-2">
              Accessibility
            </div>
            <p className="text-earth-400 text-xs font-system mb-3 leading-relaxed">
              Decorative by default — the wrapper is <code>aria-hidden</code>,
              so screen readers skip it. When an icon stands alone (no
              adjacent text label), pass <code>label</code>: the wrapper
              becomes <code>role="img"</code> with that name, and unicode
              glyph names like "white heart suit" no longer leak through.
              Don't pass <code>label</code> when the icon sits next to a
              visible text label that already names it.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="card flex flex-col items-center gap-3 py-5 text-earth-300">
                <Icon.Heart size={48} />
                <code className="text-[10px] uppercase tracking-[0.18em] text-earth-500 text-center break-all">
                  &lt;Icon.Heart /&gt;
                </code>
                <span className="text-[10px] text-earth-500 text-center">
                  decorative — SR skips it
                </span>
              </div>
              <div className="card flex flex-col items-center gap-3 py-5 text-earth-300">
                <Icon.Heart size={48} label="Heart" />
                <code className="text-[10px] uppercase tracking-[0.18em] text-earth-500 text-center break-all">
                  &lt;Icon.Heart label="Heart" /&gt;
                </code>
                <span className="text-[10px] text-earth-500 text-center">
                  meaningful — SR announces "Heart, image"
                </span>
              </div>
            </div>
          </div>
        </div>
      </Subsection>
    </Section>
  )
}
