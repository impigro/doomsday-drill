import { describe, it, expect } from 'vitest'
import { monthDoomsday } from './monthDoomsday'
import { dayOfWeek } from './dayOfWeek'
import { yearDoomsday } from './yearDoomsday'

describe('monthDoomsday', () => {
  it("every month's doomsday date falls on the year's doomsday weekday", () => {
    for (let year = 1900; year <= 2100; year++) {
      const yd = yearDoomsday(year)
      for (let month = 1; month <= 12; month++) {
        const dd = monthDoomsday(month, year)
        expect(dayOfWeek(year, month, dd)).toBe(yd)
      }
    }
  })

  it('rejects out-of-range months', () => {
    expect(() => monthDoomsday(0, 2000)).toThrow()
    expect(() => monthDoomsday(13, 2000)).toThrow()
  })
})
