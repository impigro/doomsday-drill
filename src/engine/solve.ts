import type { DayIndex } from './dayOfWeek'
import { centuryAnchor } from './centuryAnchor'
import { yearDoomsday } from './yearDoomsday'
import { monthDoomsday } from './monthDoomsday'
import { isLeapYear } from './leapYear'

export type DateInput = {
  year: number
  month: number
  day: number
}

/**
 * Full breakdown of a Doomsday solve. The UI can quiz any step and show
 * this post-solve for the learning summary.
 */
export type Solution = {
  date: DateInput
  leap: boolean
  centuryAnchor: DayIndex
  yearDoomsday: DayIndex
  monthDoomsday: number
  dayOfWeek: DayIndex
}

export function solve({ year, month, day }: DateInput): Solution {
  const ca = centuryAnchor(year)
  const yd = yearDoomsday(year)
  const md = monthDoomsday(month, year)
  const offset = day - md
  const dow = (((yd + offset) % 7) + 7) % 7
  return {
    date: { year, month, day },
    leap: isLeapYear(year),
    centuryAnchor: ca,
    yearDoomsday: yd,
    monthDoomsday: md,
    dayOfWeek: dow as DayIndex,
  }
}
