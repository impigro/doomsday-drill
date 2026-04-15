import { isLeapYear } from './leapYear'

/**
 * The doomsday *date* (day of month) for each month.
 *
 *   Even months ≥ 4:  4/4, 6/6, 8/8, 10/10, 12/12
 *   Odd months:       5/9, 9/5, 7/11, 11/7   ("I work 9-to-5 at 7-Eleven")
 *   January:          3rd  (4th in a leap year)
 *   February:         28th (29th in a leap year)
 *   March:            "Pi Day-ish" — the 7th (or 14th; we use 7)
 */
export function monthDoomsday(month: number, year: number): number {
  const leap = isLeapYear(year)
  switch (month) {
    case 1:
      return leap ? 4 : 3
    case 2:
      return leap ? 29 : 28
    case 3:
      return 7
    case 4:
      return 4
    case 5:
      return 9
    case 6:
      return 6
    case 7:
      return 11
    case 8:
      return 8
    case 9:
      return 5
    case 10:
      return 10
    case 11:
      return 7
    case 12:
      return 12
    default:
      throw new RangeError(`month out of range: ${month}`)
  }
}
