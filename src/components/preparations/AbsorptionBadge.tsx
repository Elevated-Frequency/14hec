import Badge, { type BadgeVariant } from '@/components/design-system/atoms/Badge'

/**
 * The absorption_speed data values are free text ("Very Fast (lungs)",
 * "Moderate-Fast"), so they are bucketed onto Badge's absorption scale
 * before picking the variant. Shared by the preparation list and detail.
 */
export function absorptionVariant(speed: string): BadgeVariant {
  const lc = speed.toLowerCase()
  if (lc.includes('very fast')) return 'absorption-very-fast'
  if (lc.includes('fast')) return 'absorption-fast'
  if (lc.includes('moderate')) return 'absorption-moderate'
  return 'absorption-slow'
}

export default function AbsorptionBadge({ speed }: { speed: string }) {
  return <Badge variant={absorptionVariant(speed)}>{speed}</Badge>
}
