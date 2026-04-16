import type { DayIndex } from '@/engine/dayOfWeek'
import { DAYS } from '@/engine/dayOfWeek'
import type { Solution } from '@/engine/solve'

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type DayStep = {
  kind: 'day'
  id: string
  title: string
  prompt: string
  arithmetic: string[]
  answer: DayIndex
  valid: ReadonlySet<DayIndex>
}

export type NumberStep = {
  kind: 'number'
  id: string
  title: string
  prompt: string
  arithmetic: string[]
  answer: number
  options: number[]
}

export type GuidedStep = DayStep | NumberStep

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const ANCHOR_DAYS: ReadonlySet<DayIndex> = new Set<DayIndex>([0, 2, 3, 5])
const ALL_DAYS: ReadonlySet<DayIndex> = new Set<DayIndex>([0, 1, 2, 3, 4, 5, 6])

const ANCHOR_TABLE: Record<number, string> = {
  0: 'Tue',
  1: 'Sun',
  2: 'Fri',
  3: 'Wed',
}

function dayAbbr(d: DayIndex): string {
  return DAYS[d].slice(0, 3)
}

/** Build a shuffled set of plausible month-doomsday options including the answer. */
function monthDoomsdayOptions(answer: number): number[] {
  // Common doomsday dates the learner should know
  const pool = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 28, 29]
  const opts = new Set<number>([answer])
  // Add 3-4 distractors from the pool
  const shuffled = pool.filter((n) => n !== answer).sort(() => Math.random() - 0.5)
  for (const n of shuffled) {
    if (opts.size >= 5) break
    opts.add(n)
  }
  return [...opts].sort((a, b) => a - b)
}

/** Mnemonic explanation for the month doomsday. */
function monthHint(month: number, leap: boolean): string[] {
  switch (month) {
    case 1:
      return [leap ? 'Jan → 4th (leap year)' : 'Jan → 3rd (non-leap)', 'Remember: 3rd, or 4th in leap years']
    case 2:
      return [leap ? 'Feb → 29th (leap year)' : 'Feb → 28th (non-leap)', 'The last day of February is always a doomsday']
    case 3:
      return ['Mar → 7th', 'Also 3/14 (Pi Day) — every 7th day after']
    case 4:
      return ['Apr → 4th', 'Even months ≥ 4: the month number = doomsday date']
    case 5:
      return ['May → 9th', '"I work 9-to-5 at 7-Eleven" → 5/9']
    case 6:
      return ['Jun → 6th', 'Even months ≥ 4: the month number = doomsday date']
    case 7:
      return ['Jul → 11th', '"I work 9-to-5 at 7-Eleven" → 7/11']
    case 8:
      return ['Aug → 8th', 'Even months ≥ 4: the month number = doomsday date']
    case 9:
      return ['Sep → 5th', '"I work 9-to-5 at 7-Eleven" → 9/5']
    case 10:
      return ['Oct → 10th', 'Even months ≥ 4: the month number = doomsday date']
    case 11:
      return ['Nov → 7th', '"I work 9-to-5 at 7-Eleven" → 11/7']
    case 12:
      return ['Dec → 12th', 'Even months ≥ 4: the month number = doomsday date']
    default:
      return []
  }
}

/* ------------------------------------------------------------------ */
/*  Step builders                                                      */
/* ------------------------------------------------------------------ */

export function buildGuidedSteps(solution: Solution): GuidedStep[] {
  const { date, centuryAnchor, yearDoomsday, monthDoomsday, dayOfWeek, leap } = solution
  const century = Math.floor(date.year / 100)
  const cMod = ((century % 4) + 4) % 4

  const y = ((date.year % 100) + 100) % 100
  const a = Math.floor(y / 12)
  const b = y % 12
  const c = Math.floor(b / 4)
  const sum = centuryAnchor + a + b + c

  const offset = date.day - monthDoomsday

  return [
    {
      kind: 'day',
      id: 'centuryAnchor',
      title: 'Century Anchor',
      prompt: `Anchor day for the ${century}00s?`,
      arithmetic: [
        `century = ${century}`,
        `${century} mod 4 = ${cMod}`,
        `Cycle: ${[0, 1, 2, 3].map((i) => `${i}→${ANCHOR_TABLE[i]}`).join(', ')}`,
        `${cMod} → ${dayAbbr(centuryAnchor)}`,
      ],
      answer: centuryAnchor,
      valid: ANCHOR_DAYS,
    },
    {
      kind: 'day',
      id: 'yearDoomsday',
      title: 'Year Doomsday',
      prompt: `Doomsday for ${date.year}?`,
      arithmetic: [
        `y = ${y}`,
        `a = ⌊${y} ÷ 12⌋ = ${a}`,
        `b = ${y} mod 12 = ${b}`,
        `c = ⌊${b} ÷ 4⌋ = ${c}`,
        `(${dayAbbr(centuryAnchor)} + ${a} + ${b} + ${c}) mod 7`,
        `= (${centuryAnchor} + ${a + b + c}) mod 7 = ${sum % 7} → ${dayAbbr(yearDoomsday)}`,
      ],
      answer: yearDoomsday,
      valid: ALL_DAYS,
    },
    {
      kind: 'number',
      id: 'monthDoomsday',
      title: 'Month Doomsday',
      prompt: `Doomsday date for this month?`,
      arithmetic: monthHint(date.month, leap),
      answer: monthDoomsday,
      options: monthDoomsdayOptions(monthDoomsday),
    },
    {
      kind: 'day',
      id: 'dayOfWeek',
      title: 'Day of the Week',
      prompt: `What day of the week?`,
      arithmetic: [
        `target = ${date.day}, doomsday date = ${monthDoomsday}`,
        `offset = ${date.day} − ${monthDoomsday} = ${offset >= 0 ? '+' : ''}${offset}`,
        `(${dayAbbr(yearDoomsday)} + ${offset}) mod 7`,
        `= (${yearDoomsday} + ${offset}) mod 7 → ${dayAbbr(dayOfWeek)}`,
      ],
      answer: dayOfWeek,
      valid: ALL_DAYS,
    },
  ]
}
