import type { DayIndex } from './dayOfWeek'
import { centuryAnchor } from './centuryAnchor'

/**
 * Day-of-week of the doomsday for a given year ("a+b+c" method).
 *
 *   y = year mod 100
 *   a = ⌊y / 12⌋
 *   b = y mod 12
 *   c = ⌊b / 4⌋
 *   doomsday = (centuryAnchor + a + b + c) mod 7
 *
 * This is one of several valid methods; the engine is structured so an
 * alternative (e.g. "odd+11") can be introduced as a separate module.
 */
export function yearDoomsday(year: number): DayIndex {
  const y = ((year % 100) + 100) % 100
  const a = Math.floor(y / 12)
  const b = y % 12
  const c = Math.floor(b / 4)
  return (((centuryAnchor(year) + a + b + c) % 7) + 7) % 7 as DayIndex
}
