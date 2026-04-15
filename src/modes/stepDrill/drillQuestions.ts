import type { DayIndex } from '@/engine/dayOfWeek'
import { centuryAnchor } from '@/engine/centuryAnchor'
import { yearDoomsday } from '@/engine/yearDoomsday'
import { randomDate } from '@/engine/randomDate'
import type { YearRange } from '@/engine/randomDate'

export type DrillStep = 'centuryAnchor' | 'yearDoomsday'
export type DrillKind = DrillStep | 'mixed'

export const DRILL_KIND_LABEL: Record<DrillKind, string> = {
  centuryAnchor: 'Century Anchor',
  yearDoomsday: 'Year Doomsday',
  mixed: 'Mixed',
}

export const DRILL_KIND_BLURB: Record<DrillKind, string> = {
  centuryAnchor: 'Name the anchor day for a century.',
  yearDoomsday: 'Name the doomsday for any year.',
  mixed: 'Alternates between anchor and year.',
}

const ANCHOR_DAYS: ReadonlySet<DayIndex> = new Set<DayIndex>([0, 2, 3, 5])
const ALL_DAYS: ReadonlySet<DayIndex> = new Set<DayIndex>([0, 1, 2, 3, 4, 5, 6])

export type DrillQuestion = {
  step: DrillStep
  prompt: string
  answer: DayIndex
  valid: ReadonlySet<DayIndex>
}

export function nextQuestion(
  kind: DrillKind,
  range?: YearRange,
  rng: () => number = Math.random,
): DrillQuestion {
  const step: DrillStep =
    kind === 'mixed' ? (rng() < 0.5 ? 'centuryAnchor' : 'yearDoomsday') : kind
  const { year } = randomDate(range, rng)
  if (step === 'centuryAnchor') {
    const century = Math.floor(year / 100)
    return {
      step,
      prompt: `Anchor day for the ${century}00s?`,
      answer: centuryAnchor(year),
      valid: ANCHOR_DAYS,
    }
  }
  return {
    step,
    prompt: `Doomsday for ${year}?`,
    answer: yearDoomsday(year),
    valid: ALL_DAYS,
  }
}
