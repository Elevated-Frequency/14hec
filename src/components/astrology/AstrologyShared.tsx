import type { Plant } from '@/types'
import Type from '@/components/design-system/atoms/Type'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'

// PlanetTile reserves a 180px icon slot, so the list column needs a
// floor wide enough to keep the text from getting squeezed.
export const ASTROLOGY_LIST_WIDTH = 'lg:min-w-[400px]'

// Matches the rendered height of AstrologyShell's overlay header
// (pt-6 + Display heading + mt-1 + text-base subtext + pb-4 ≈ 104px).
// Applied as top padding on the list/detail scroll panes so initial
// content sits below the glassy header on desktop. Mobile uses a
// sticky header that occupies its own flow space, so no inset there.
export const ASTROLOGY_TOP_INSET = 'lg:pt-28'

export const slug = (name: string) => name.toLowerCase()

/**
 * The "Associated Plants" section shared by the sign and planet detail
 * panes: a labelled section of plant links with Latin-name secondaries.
 * Renders nothing when the entity has no plants.
 */
export function AssociatedPlants({ plants }: { plants: Plant[] }) {
  if (plants.length === 0) return null
  return (
    <section aria-label="Associated Plants">
      <Type.SectionLabel as="h3" className="mb-2">
        Associated Plants
      </Type.SectionLabel>
      <DetailLinkList>
        {plants.map((plant) => (
          <DetailLinkList.Item
            key={plant.id}
            to={`/plants/${plant.id}`}
            primary={plant.common_name}
            secondary={<Type.Branded.Latin>{plant.latin_name}</Type.Branded.Latin>}
          />
        ))}
      </DetailLinkList>
    </section>
  )
}
