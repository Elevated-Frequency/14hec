import { describe, it, expect } from 'vitest'
import { getOptimalActivities } from './optimal-activities'
import { DAY_RULERS } from './chaldean'

describe('getOptimalActivities', () => {
  it('returns activities for each classical planet', () => {
    const planets = [...new Set(DAY_RULERS)]
    for (const planet of planets) {
      const activities = getOptimalActivities(planet)
      expect(activities.length).toBeGreaterThan(0)
    }
  })

  it('returns an empty array for an unknown planet', () => {
    expect(getOptimalActivities('Pluto')).toEqual([])
  })
})
