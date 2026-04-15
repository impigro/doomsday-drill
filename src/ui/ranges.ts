import {
  EXTREME_RANGE,
  NORMAL_RANGE,
  WIDE_RANGE,
} from '@/engine/randomDate'
import type { YearRange } from '@/engine/randomDate'

export type RangeId = 'normal' | 'wide' | 'extreme'

export type RangeEntry = { id: RangeId; label: string; range: YearRange }

export const RANGES: RangeEntry[] = [
  { id: 'normal', label: '1900 – 2100', range: NORMAL_RANGE },
  { id: 'wide', label: '1500 – 2500', range: WIDE_RANGE },
  { id: 'extreme', label: '0 – 5000', range: EXTREME_RANGE },
]

export function rangeFromId(id: RangeId): YearRange {
  return (RANGES.find((r) => r.id === id) ?? RANGES[0]).range
}
