import type { DayIndex } from '@/engine/dayOfWeek'
import { centuryAnchor } from '@/engine/centuryAnchor'
import { yearDoomsday } from '@/engine/yearDoomsday'
import { randomDate } from '@/engine/randomDate'
import type { YearRange } from '@/engine/randomDate'

export type DrillStep = 'centuryAnchor' | 'yearDoomsday'
export type DrillKind = DrillStep | 'mixed' | 'arithmetic'

export const DRILL_KIND_LABEL: Record<DrillKind, string> = {
  centuryAnchor: 'Century Anchor',
  yearDoomsday: 'Year Doomsday',
  mixed: 'Mixed',
  arithmetic: 'Arithmetic',
}

export const DRILL_KIND_BLURB: Record<DrillKind, string> = {
  centuryAnchor: 'Name the anchor day for a century.',
  yearDoomsday: 'Name the doomsday for any year.',
  mixed: 'Alternates between anchor and year.',
  arithmetic: 'Mental math: (anchor + a + b + c) mod 7.',
}

const ANCHOR_DAYS: ReadonlySet<DayIndex> = new Set<DayIndex>([0, 2, 3, 5])
const ALL_DAYS: ReadonlySet<DayIndex> = new Set<DayIndex>([0, 1, 2, 3, 4, 5, 6])

export type DrillQuestion = {
  step: DrillStep
  prompt: string
  answer: DayIndex
  valid: ReadonlySet<DayIndex>
  /** Century number (e.g. 19 for the 1900s). Set for centuryAnchor questions. */
  century?: number
}

function nextArithmeticQuestion(
  rng: () => number = Math.random,
): DrillQuestion {
  // Realistic Doomsday algorithm values:
  // anchor: 0-6, a: 0-8 (⌊99/12⌋=8), b: 0-11, c: 0-2 (⌊11/4⌋=2)
  const anchor = Math.floor(rng() * 7) as DayIndex
  const a = Math.floor(rng() * 9)   // 0..8
  const b = Math.floor(rng() * 12)  // 0..11
  const c = Math.floor(rng() * 3)   // 0..2
  const answer = (((anchor + a + b + c) % 7) + 7) % 7 as DayIndex

  return {
    step: 'centuryAnchor', // dummy — not used for arithmetic display
    prompt: `(${anchor} + ${a} + ${b} + ${c}) mod 7 ?`,
    answer,
    valid: ALL_DAYS,
  }
}

export function nextQuestion(
  kind: DrillKind,
  range?: YearRange,
  rng: () => number = Math.random,
  prev?: DrillQuestion,
): DrillQuestion {
  if (kind === 'arithmetic') return nextArithmeticQuestion(rng)

  const step: DrillStep =
    kind === 'mixed' ? (rng() < 0.5 ? 'centuryAnchor' : 'yearDoomsday') : kind

  if (step === 'centuryAnchor') {
    // Reroll if the drawn century matches the previous centuryAnchor question —
    // consecutive repeats feel like dead questions in a drill.
    const avoid = prev?.step === 'centuryAnchor' ? prev.century : undefined
    let year = 0
    let century = 0
    for (let tries = 0; tries < 10; tries++) {
      year = randomDate(range, rng).year
      century = Math.floor(year / 100)
      if (avoid === undefined || century !== avoid) break
    }
    return {
      step,
      prompt: `Anchor day for the ${century}00s?`,
      answer: centuryAnchor(year),
      valid: ANCHOR_DAYS,
      century,
    }
  }

  const { year } = randomDate(range, rng)
  return {
    step,
    prompt: `Doomsday for ${year}?`,
    answer: yearDoomsday(year),
    valid: ALL_DAYS,
  }
}
