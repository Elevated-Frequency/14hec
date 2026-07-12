import { useParams } from 'react-router-dom'
import Type from '@/components/design-system/atoms/Type'
import DetailSection from '@/components/design-system/components/DetailSection'
import EmptyState from '@/components/design-system/components/EmptyState'
import { findProtocolBySlug } from './entheogenicProtocols'

export default function EntheogenicProtocolDetail() {
  const { slug } = useParams<{ slug: string }>()
  const protocol = findProtocolBySlug(slug)

  if (!protocol) {
    return (
      <div className="p-8 lg:pl-2">
        <EmptyState icon="✦" headline="Protocol not found">
          Select a journey protocol from the list to view its guidance.
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="p-8 lg:pl-2 space-y-5 animate-fade-in">
      <header>
        <div className="flex items-center gap-3 mb-2">
          <span aria-hidden="true" className="text-xl opacity-50">
            {protocol.icon}
          </span>
          <Type.Heading className="text-botanical-400">
            {protocol.name}
          </Type.Heading>
        </div>
        <Type.BodySmall className="text-earth-400 leading-relaxed">
          {protocol.description}
        </Type.BodySmall>
      </header>

      <DetailSection.Botanical title="Journey Phases">
        <ol className="list-none">
          {protocol.phases.map((phase, i) => (
            <li key={phase.name} className="relative pl-8 pb-6 last:pb-0">
              {i < protocol.phases.length - 1 && (
                <div
                  aria-hidden="true"
                  className="absolute left-[7px] top-4 bottom-0 w-px bg-gradient-to-b from-botanical-700/50 to-botanical-700/10"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute left-0 top-1 w-[15px] h-[15px] rounded-full border-2 border-botanical-600 bg-earth-950 shadow-[0_0_8px_var(--tw-shadow-color)] shadow-botanical-500/20"
              />
              <div className="text-xs text-botanical-500 mb-1 font-medium">
                {phase.duration}
              </div>
              <Type.CardTitle className="text-earth-200 mb-1.5">
                {phase.name}
              </Type.CardTitle>
              <Type.Caption as="p" className="leading-relaxed">
                {phase.guidance}
              </Type.Caption>
            </li>
          ))}
        </ol>
      </DetailSection.Botanical>
    </div>
  )
}
