import { describe, it, expect } from 'vitest'
import { groupByPlant } from './CrossReferenceResults'

describe('groupByPlant', () => {
  it('returns no groups for no rows', () => {
    expect(groupByPlant([])).toEqual([])
  })

  it('gathers every row for a plant under one entry', () => {
    const rows = [
      { id: 7, ailment_name: 'Anxiety' },
      { id: 7, ailment_name: 'Insomnia' },
      { id: 3, ailment_name: 'Headache' },
    ]

    const grouped = groupByPlant(rows)

    expect(grouped).toHaveLength(2)
    const seven = grouped.find(([plantId]) => plantId === '7')
    expect(seven).toBeDefined()
    if (!seven) throw new Error('Plant 7 missing from groups')
    expect(seven[1].map((r) => r.ailment_name)).toEqual(['Anxiety', 'Insomnia'])
  })

  it('orders groups by ascending plant id, as the view always has', () => {
    const rows = [{ id: 42 }, { id: 3 }, { id: 42 }, { id: 17 }]

    expect(groupByPlant(rows).map(([plantId]) => plantId)).toEqual(['3', '17', '42'])
  })
})
