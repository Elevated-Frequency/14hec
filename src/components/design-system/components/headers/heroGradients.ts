/**
 * The hero gradient and orb catalog — the single greppable point for the
 * ambient color washes behind detail-page headers. Feature views pass
 * these to `HeroHeader` instead of authoring gradient strings inline
 * (charter #2: no raw color values in feature components).
 *
 * Keys come from the app's two vocabularies: plant categories
 * (conventional / entheogenic / both), seasons, HMBS domains, and
 * planets. Add a key here when a new domain surface needs a hero wash;
 * the swatch then appears in the catalog's Headers section.
 */

const DARK_STANDARD = 'rgba(16, 15, 12, 0.85)'

export const heroGradients = {
  // Plant categories — three-stop washes used by PlantDetail.
  conventional: `linear-gradient(135deg, rgba(26, 90, 58, 0.12) 0%, ${DARK_STANDARD} 50%, rgba(93, 168, 126, 0.04) 100%)`,
  entheogenic: `linear-gradient(135deg, rgba(52, 28, 115, 0.15) 0%, ${DARK_STANDARD} 50%, rgba(124, 94, 237, 0.04) 100%)`,
  both: `linear-gradient(135deg, rgba(26, 90, 58, 0.1) 0%, ${DARK_STANDARD} 50%, rgba(52, 28, 115, 0.08) 100%)`,
  // The quiet default wash for detail heroes with no category theming.
  ambient: `linear-gradient(135deg, rgba(93, 168, 126, 0.04) 0%, ${DARK_STANDARD} 40%, rgba(124, 94, 237, 0.03) 100%)`,
  // Seasons
  spring: `linear-gradient(135deg, rgba(61, 138, 94, 0.12), ${DARK_STANDARD})`,
  summer: `linear-gradient(135deg, rgba(245, 158, 11, 0.12), ${DARK_STANDARD})`,
  autumn: `linear-gradient(135deg, rgba(249, 115, 22, 0.12), ${DARK_STANDARD})`,
  winter: `linear-gradient(135deg, rgba(59, 130, 246, 0.08), ${DARK_STANDARD})`,
  // HMBS domains
  heart: `linear-gradient(135deg, rgba(244, 63, 94, 0.12), ${DARK_STANDARD})`,
  mind: `linear-gradient(135deg, rgba(59, 130, 246, 0.12), ${DARK_STANDARD})`,
  body: `linear-gradient(135deg, rgba(61, 138, 94, 0.12), ${DARK_STANDARD})`,
  spirit: `linear-gradient(135deg, rgba(168, 85, 247, 0.12), ${DARK_STANDARD})`,
  // Planets
  sun: `linear-gradient(135deg, rgba(245, 158, 11, 0.10), ${DARK_STANDARD})`,
  moon: `linear-gradient(135deg, rgba(147, 197, 253, 0.08), ${DARK_STANDARD})`,
  mercury: `linear-gradient(135deg, rgba(52, 211, 153, 0.08), ${DARK_STANDARD})`,
  venus: `linear-gradient(135deg, rgba(244, 114, 182, 0.08), ${DARK_STANDARD})`,
  mars: `linear-gradient(135deg, rgba(248, 113, 113, 0.08), ${DARK_STANDARD})`,
  jupiter: `linear-gradient(135deg, rgba(196, 181, 253, 0.08), ${DARK_STANDARD})`,
  saturn: `linear-gradient(135deg, rgba(156, 163, 175, 0.08), ${DARK_STANDARD})`,
} as const

export type HeroGradientKey = keyof typeof heroGradients

/**
 * Orb colors paired with the gradients above — passed to `HeroHeader`'s
 * `orbs` prop for the ambient blur elements.
 */
export const heroOrbs = {
  botanical: 'rgba(61, 138, 94, 0.3)',
  celestial: 'rgba(124, 94, 237, 0.25)',
  blue: 'rgba(59, 130, 246, 0.3)',
  gold: 'rgba(234, 179, 8, 0.3)',
} as const

export type HeroOrbKey = keyof typeof heroOrbs
