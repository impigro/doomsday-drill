import type { DateInput } from './solve'
import { isLeapYear } from './leapYear'

export type YearRange = { min: number; max: number }

export const NORMAL_RANGE: YearRange = { min: 1900, max: 2100 }
export const WIDE_RANGE: YearRange = { min: 1500, max: 2500 }
export const EXTREME_RANGE: YearRange = { min: 0, max: 5000 }

function daysInMonth(month: number, year: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28
  return [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]
}

/**
 * Uniform-ish random date in the inclusive range. Not weighted by month
 * length — each (year, month) bucket is equally likely — which is fine
 * for a drill.
 */
export function randomDate(range: YearRange = NORMAL_RANGE, rng: () => number = Math.random): DateInput {
  const year = range.min + Math.floor(rng() * (range.max - range.min + 1))
  const month = 1 + Math.floor(rng() * 12)
  const day = 1 + Math.floor(rng() * daysInMonth(month, year))
  return { year, month, day }
}
