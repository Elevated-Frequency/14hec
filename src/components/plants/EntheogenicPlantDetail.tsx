import { useParams } from 'react-router-dom'
import { api } from '@/data/api'
import type { PlantDetail as PlantDetailType } from '../../types'
import Badge from '@/components/design-system/atoms/Badge'
import Button from '@/components/design-system/atoms/Button'
import Skeleton from '@/components/design-system/atoms/Skeleton'
import Type from '@/components/design-system/atoms/Type'
import DetailFact, { DetailFactList } from '@/components/design-system/components/DetailFact'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'
import DetailSection from '@/components/design-system/components/DetailSection'
import EmptyState from '@/components/design-system/components/EmptyState'
import ResourceBoundary from '@/components/design-system/components/ResourceBoundary'
import { useResource } from '@/components/design-system/hooks/useResource'
import EthicalPracticePanel from './EthicalPracticePanel'

export default function EntheogenicPlantDetail() {
  const { id } = useParams<{ id: string }>()
  const { resource, retry } = useResource(() => {
    const numericId = Number(id)
    if (Number.isNaN(numericId)) return Promise.resolve(null)
    return api.getPlantById(numericId)
  }, [id])

  return (
    <ResourceBoundary
      resource={resource}
      loading={
        <div
          role="status"
          aria-label="Loading"
          className="p-8 lg:pl-2 space-y-5 animate-fade-in"
        >
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      }
      missing={
        <div className="p-8 lg:pl-2">
          <EmptyState icon="✦" headline="Plant not found">
            Select a plant from the list to view its profile.
          </EmptyState>
        </div>
      }
      onRetry={retry}
    >
      {(plant) => <EntheogenicPlantRecord plant={plant} />}
    </ResourceBoundary>
  )
}

function EntheogenicPlantRecord({ plant }: { plant: PlantDetailType }) {
  const psychoactiveCompounds = plant.compounds.filter((c) => c.psychoactive)
  const clinicalEvidence = plant.ailmentAssociations.filter(
    (a) => a.evidence_level === 'clinical',
  )

  return (
    <div className="p-8 lg:pl-2 space-y-5 animate-fade-in">
      <header className="flex justify-between items-start gap-4">
        <div>
          <Type.Heading className="text-celestial-400">
            {plant.common_name}
          </Type.Heading>
          <Type.Branded.Latin className="block text-sm text-earth-500">
            {plant.latin_name}
          </Type.Branded.Latin>
        </div>
        <Button.Ghost route={`/plants/${plant.id}`} className="text-xs">
          Full profile →
        </Button.Ghost>
      </header>

      <Type.BodySmall className="leading-relaxed">
        {plant.description}
      </Type.BodySmall>

      {psychoactiveCompounds.length > 0 && (
        <DetailSection.Celestial title="Psychoactive Compounds">
          <DetailFactList columns={1}>
            {psychoactiveCompounds.map((compound) => (
              <DetailFact key={compound.id} label={compound.name}>
                <span className="block text-xs text-earth-500">
                  {compound.compound_type}
                </span>
                <Type.Caption as="p" className="mt-1 leading-relaxed">
                  {compound.pharmacological_action}
                </Type.Caption>
              </DetailFact>
            ))}
          </DetailFactList>
        </DetailSection.Celestial>
      )}

      {plant.planetAssociations.length > 0 && (
        <DetailSection.Celestial title="Celestial Governance">
          <ul className="list-none space-y-2">
            {plant.planetAssociations.map((assoc) => (
              <li
                key={assoc.planet_id}
                className="flex items-center gap-3 rounded-xl p-3 bg-white/[0.03] border border-white/[0.04]"
              >
                <span aria-hidden="true" className="text-xl">
                  {assoc.planet_symbol}
                </span>
                <span className="text-earth-200">{assoc.planet_name}</span>
                {assoc.notes && (
                  <span className="text-xs text-earth-500">- {assoc.notes}</span>
                )}
              </li>
            ))}
          </ul>
        </DetailSection.Celestial>
      )}

      {clinicalEvidence.length > 0 && (
        <DetailSection.Botanical title="Clinical Evidence">
          <DetailLinkList>
            {clinicalEvidence.map((assoc) => (
              <DetailLinkList.Item
                key={assoc.id}
                to={`/ailments/${assoc.ailment_id}`}
                primary={assoc.ailment_name}
                trailing={<Badge.Clinical>clinical</Badge.Clinical>}
              >
                <Type.Caption as="p" className="mt-1 leading-relaxed">
                  {assoc.efficacy_notes}
                </Type.Caption>
              </DetailLinkList.Item>
            ))}
          </DetailLinkList>
        </DetailSection.Botanical>
      )}

      {plant.safety_notes && !plant.ethicalPractice && (
        <DetailSection.Danger title="Safety & Contraindications" icon="⚠">
          <Type.Caption as="p" className="leading-relaxed">
            {plant.safety_notes}
          </Type.Caption>
        </DetailSection.Danger>
      )}

      {plant.doctrine_of_signatures && (
        <DetailSection.Botanical title="Doctrine of Signatures">
          <Type.Caption as="p" className="italic leading-relaxed">
            {plant.doctrine_of_signatures}
          </Type.Caption>
        </DetailSection.Botanical>
      )}

      {plant.ethicalPractice && <EthicalPracticePanel data={plant.ethicalPractice} />}
    </div>
  )
}
