import { describe, it, expect } from 'vitest'
import { centuryAnchor } from './centuryAnchor'
import { DAYS } from './dayOfWeek'

describe('centuryAnchor', () => {
  it.each([
    [1600, 'Tuesday'],
    [1700, 'Sunday'],
    [1800, 'Friday'],
    [1900, 'Wednesday'],
    [2000, 'Tuesday'],
    [2100, 'Sunday'],
    [2400, 'Tuesday'],
    [2023, 'Tuesday'],
  ])('%i → %s', (year, expected) => {
    expect(DAYS[centuryAnchor(year)]).toBe(expected)
  })
})
