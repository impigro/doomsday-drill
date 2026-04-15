import { describe, it, expect } from 'vitest'
import { yearDoomsday } from './yearDoomsday'
import { dayOfWeek, DAYS } from './dayOfWeek'
import { isLeapYear } from './leapYear'

/**
 * A known doomsday date is April 4 (4/4). Every year's "doomsday" day-of-week
 * is the day that April 4 falls on — so we can validate yearDoomsday against
 * the ground-truth dayOfWeek using that anchor date.
 */
function groundTruthYearDoomsday(year: number): number {
  return dayOfWeek(year, 4, 4)
}

describe('yearDoomsday', () => {
  it('matches the ground truth (April 4) for every year 1800–2200', () => {
    for (let y = 1800; y <= 2200; y++) {
      expect(DAYS[yearDoomsday(y)]).toBe(DAYS[groundTruthYearDoomsday(y)])
    }
  })

  it('also matches on Feb 28/29 (another doomsday date)', () => {
    for (let y = 1900; y <= 2100; y++) {
      const febDoom = isLeapYear(y) ? 29 : 28
      expect(DAYS[yearDoomsday(y)]).toBe(DAYS[dayOfWeek(y, 2, febDoom)])
    }
  })
})
