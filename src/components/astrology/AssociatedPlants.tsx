import type { Plant } from '@/types'
import Type from '@/components/design-system/atoms/Type'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'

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
