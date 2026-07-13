const OPTIMAL_ACTIVITIES: Record<string, string[]> = {
  Sun: ['Harvesting solar herbs (rosemary, St. John\'s Wort)', 'Preparing vitalizing tonics', 'Setting intentions for healing'],
  Moon: ['Harvesting lunar herbs (mugwort, jasmine)', 'Making flower essences', 'Dream work preparations', 'Planting by moonlight'],
  Mercury: ['Studying herbal properties', 'Blending tinctures', 'Communication about healing', 'Preparing nervine herbs'],
  Venus: ['Harvesting flowers for beauty preparations', 'Making rose water', 'Preparing love and harmony elixirs'],
  Mars: ['Harvesting roots and protective herbs', 'Making stimulating preparations', 'Physical cleansing rituals'],
  Jupiter: ['Expanding herbal knowledge', 'Making liver tonics', 'Generous giving of medicine', 'Planting for abundance'],
  Saturn: ['Harvesting bark and structural herbs', 'Making long-term tinctures', 'Bone and joint preparations', 'Grounding practices'],
}

export function getOptimalActivities(planetName: string): string[] {
  return OPTIMAL_ACTIVITIES[planetName] ?? []
}
