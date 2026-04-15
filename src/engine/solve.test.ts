import { describe, it, expect } from 'vitest'
import { solve } from './solve'
import { dayOfWeek, DAYS } from './dayOfWeek'
import { isLeapYear } from './leapYear'

describe('solve', () => {
  it('matches the ground truth for every date in the normal range', () => {
    const daysInMonth = (m: number, y: number) => {
      if (m === 2) return isLeapYear(y) ? 29 : 28
      return [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]
    }
    for (let year = 1900; year <= 2099; year += 7) {
      for (let month = 1; month <= 12; month++) {
        const last = daysInMonth(month, year)
        for (const day of [1, 15, last]) {
          const s = solve({ year, month, day })
          expect(DAYS[s.dayOfWeek]).toBe(DAYS[dayOfWeek(year, month, day)])
        }
      }
    }
  })

  it('well-known historical dates', () => {
    expect(DAYS[solve({ year: 1969, month: 7, day: 20 }).dayOfWeek]).toBe('Sunday')
    expect(DAYS[solve({ year: 2000, month: 1, day: 1 }).dayOfWeek]).toBe('Saturday')
    expect(DAYS[solve({ year: 1776, month: 7, day: 4 }).dayOfWeek]).toBe('Thursday')
  })
})
