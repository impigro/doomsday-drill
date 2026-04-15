import type { DayIndex } from './dayOfWeek'

/**
 * Century anchor day for Conway's Doomsday algorithm.
 *
 * The anchor cycles every 400 years over [Tue, Sun, Fri, Wed]:
 *   century mod 4 = 0 → Tuesday    (e.g. 1600, 2000, 2400)
 *   century mod 4 = 1 → Sunday     (e.g. 1700, 2100)
 *   century mod 4 = 2 → Friday     (e.g. 1800, 2200)
 *   century mod 4 = 3 → Wednesday  (e.g. 1900, 2300)
 */
const ANCHORS: readonly DayIndex[] = [2, 0, 5, 3]

export function centuryAnchor(year: number): DayIndex {
  const century = Math.floor(year / 100)
  const idx = ((century % 4) + 4) % 4
  return ANCHORS[idx]
}
