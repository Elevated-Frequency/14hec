import { useId, type ReactNode } from 'react'
import Type from '../atoms/Type'

/**
 * Tones follow the section's subject, per the badge/domain color language:
 * `botanical` and `celestial` glow for plant and astrological subjects,
 * `gold` for teachings, `teal` for living presence, `danger` for
 * contraindications, `caution` for safety notes. `sun`, `moon`, and
 * `rising` wash celestial glass with each natal placement's tint —
 * the same amber/blue/rose the natal form's headings wear — so the
 * result sections read back to their form controls by color.
 */
export type DetailSectionTone =
  | 'default'
  | 'botanical'
  | 'celestial'
  | 'gold'
  | 'teal'
  | 'danger'
  | 'caution'
  | 'sun'
  | 'moon'
  | 'rising'

export interface DetailSectionProps {
  /** Section heading, rendered as an `h2` in the type scale. */
  title: ReactNode
  /** Decorative glyph before the title. Always `aria-hidden`. */
  icon?: ReactNode
  tone?: DetailSectionTone
  /** Right-aligned header content (filters, counts, buttons). */
  actions?: ReactNode
  /** Merged onto the `<section>` — grid spans (`lg:col-span-2`) live here. */
  className?: string
  children: ReactNode
}

type VariantSectionProps = Omit<DetailSectionProps, 'tone'>

// Surfaces wrap the established glass classes; tone overlays are Tailwind
// utilities, which win over the component-layer `card` styles.
//
// Gold is the sacred-register surface: gold in the upper-left falls
// through a dark middle to a spirit-purple edge, under an amber glow
// (`shadow-glass-gold`) with a blurred warm orb in the upper-right —
// the `after:` pseudo-element, clipped by `overflow-hidden`.
const toneSurface: Record<DetailSectionTone, string> = {
  default: 'card',
  botanical: 'card-glow-botanical',
  celestial: 'card-glow-celestial',
  gold:
    'card border-gold-500/10 shadow-glass-gold overflow-hidden ' +
    'bg-gradient-to-br from-gold-500/[0.06] via-earth-950/[0.88] via-40% to-purple-500/[0.04] ' +
    "after:content-[''] after:absolute after:-top-20 after:-right-20 after:h-60 after:w-60 " +
    'after:rounded-full after:bg-gold-500/[0.06] after:blur-[80px] after:pointer-events-none',
  teal: 'card border-teal-500/10 bg-gradient-to-br from-teal-500/[0.05] to-transparent',
  danger: 'card border-red-500/10 bg-gradient-to-br from-red-500/[0.06] to-transparent',
  caution: 'card border-amber-500/10 bg-gradient-to-br from-amber-500/[0.05] to-transparent',
  sun: 'card-glow-celestial bg-gradient-to-br from-amber-500/[0.08] to-earth-950/[0.85]',
  moon: 'card-glow-celestial bg-gradient-to-br from-blue-500/[0.08] to-earth-950/[0.85]',
  rising: 'card-glow-celestial bg-gradient-to-br from-rose-500/[0.08] to-earth-950/[0.85]',
}

const toneTitle: Record<DetailSectionTone, string> = {
  default: '',
  botanical: '',
  celestial: '',
  gold: '',
  teal: '',
  danger: 'text-red-300',
  caution: 'text-amber-400',
  sun: '',
  moon: '',
  rising: '',
}

// The sun/moon/rising icon tints are the same classes NatalInput's
// ROLE_CONFIG headings use. Change them together.
const toneIcon: Record<DetailSectionTone, string> = {
  default: 'opacity-50',
  botanical: 'opacity-50',
  celestial: 'opacity-50',
  gold: 'text-gold-400 opacity-60',
  teal: 'text-teal-300 opacity-60',
  danger: 'text-red-400',
  caution: 'text-amber-500',
  sun: 'text-amber-400',
  moon: 'text-blue-300',
  rising: 'text-rose-300',
}

/**
 * Content section card for detail pages — the canonical unit of a detail
 * view's body. A `<section>` labelled by its heading so every section is a
 * navigable landmark.
 *
 *   <DetailSection.Celestial title="Astrology" icon={<Icon.Sun />}>
 *     …
 *   </DetailSection.Celestial>
 */
function DetailSection({
  title,
  icon,
  tone = 'default',
  actions,
  className,
  children,
}: DetailSectionProps) {
  const headingId = useId()
  const classes = [toneSurface[tone], 'p-5', className].filter(Boolean).join(' ')
  const titleClasses = ['mb-0', toneTitle[tone]].filter(Boolean).join(' ')

  return (
    <section aria-labelledby={headingId} className={classes}>
      <div className="flex items-center gap-3 mb-4">
        {icon !== undefined && (
          <span aria-hidden="true" className={`text-xl ${toneIcon[tone]}`}>
            {icon}
          </span>
        )}
        <Type.SectionTitle id={headingId} className={titleClasses}>
          {title}
        </Type.SectionTitle>
        {actions !== undefined && <div className="ml-auto">{actions}</div>}
      </div>
      {children}
    </section>
  )
}

const Botanical = (props: VariantSectionProps) => <DetailSection {...props} tone="botanical" />
Botanical.displayName = 'DetailSection.Botanical'

const Celestial = (props: VariantSectionProps) => <DetailSection {...props} tone="celestial" />
Celestial.displayName = 'DetailSection.Celestial'

const Gold = (props: VariantSectionProps) => <DetailSection {...props} tone="gold" />
Gold.displayName = 'DetailSection.Gold'

const Teal = (props: VariantSectionProps) => <DetailSection {...props} tone="teal" />
Teal.displayName = 'DetailSection.Teal'

const Danger = (props: VariantSectionProps) => <DetailSection {...props} tone="danger" />
Danger.displayName = 'DetailSection.Danger'

const Caution = (props: VariantSectionProps) => <DetailSection {...props} tone="caution" />
Caution.displayName = 'DetailSection.Caution'

const Sun = (props: VariantSectionProps) => <DetailSection {...props} tone="sun" />
Sun.displayName = 'DetailSection.Sun'

const Moon = (props: VariantSectionProps) => <DetailSection {...props} tone="moon" />
Moon.displayName = 'DetailSection.Moon'

const Rising = (props: VariantSectionProps) => <DetailSection {...props} tone="rising" />
Rising.displayName = 'DetailSection.Rising'

export default Object.assign(DetailSection, {
  Botanical,
  Celestial,
  Gold,
  Teal,
  Danger,
  Caution,
  Sun,
  Moon,
  Rising,
})
