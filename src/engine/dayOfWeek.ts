export const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const

export type DayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6
export type DayName = (typeof DAYS)[number]

/**
 * Ground-truth day-of-week via proleptic Gregorian calendar (JS Date).
 * Used to validate algorithm implementations in tests.
 */
export function dayOfWeek(year: number, month: number, day: number): DayIndex {
  const d = new Date(Date.UTC(year, month - 1, day))
  if (year >= 0 && year < 100) d.setUTCFullYear(year)
  return d.getUTCDay() as DayIndex
}
