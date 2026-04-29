import type { DayIndex } from '@/engine/dayOfWeek'
import { DAYS } from '@/engine/dayOfWeek'
import type { Solution } from '@/engine/solve'
import { monthName, ordinal } from '@/modes/stepByStep/formatDate'

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type GuidedStep = {
  id: 'centuryAnchor' | 'yearDoomsday' | 'dayOfWeek'
  title: string
  prompt: string
  /** Scratch work always visible in the notebook. Never reveals the answer. */
  working: string[]
  /** Extra lines shown only after "Show answer" (or correct pick). */
  hiddenWorking: string[]
  answer: DayIndex
  valid: ReadonlySet<DayIndex>
  givenLabel: string
}

export type MonthMnemonic = {
  month: number
  leap: boolean
  date: number
  primary: string
  note: string
  alternates: string[]
}

export type GuidedPlan = {
  steps: GuidedStep[]
  month: MonthMnemonic
  /** Post-monthDD-reveal offset arithmetic for step 3 (visible working). */
  offsetWorking: string[]
  /** Post-reveal arithmetic for step 3 (hidden until "Show answer"). */
  offsetHiddenWorking: () => string[]
}

const ANCHOR_DAYS: ReadonlySet<DayIndex> = new Set<DayIndex>([0, 2, 3, 5])
const ALL_DAYS: ReadonlySet<DayIndex> = new Set<DayIndex>([0, 1, 2, 3, 4, 5, 6])

const MNEMONIC = '2053' as const

function dayAbbr(d: DayIndex): string {
  return DAYS[d].slice(0, 3)
}

/* ------------------------------------------------------------------ */
/*  Month doomsday mnemonics                                           */
/* ------------------------------------------------------------------ */

function monthMnemonic(month: number, leap: boolean, date: number): MonthMnemonic {
  const base = (primary: string, note: string, alternates: string[]): MonthMnemonic => ({
    month,
    leap,
    date,
    primary,
    note,
    alternates,
  })
  switch (month) {
    case 1:
      return base(
        leap ? 'Jan 4 (leap year)' : 'Jan 3 (common year)',
        '3rd normally, 4th in leap years.',
        ['Leap-sensitive: Jan 3/4 · Feb 28/29 · Mar 0'],
      )
    case 2:
      return base(
        leap ? 'Feb 29 (leap year)' : 'Feb 28 (common year)',
        'The last day of February is always doomsday.',
        ['Leap-sensitive: Jan 3/4 · Feb 28/29 · Mar 0'],
      )
    case 3:
      return base(
        'Mar 0',
        '"Mar 0" = the last day of February (28 or 29).',
        ['Alt: Mar 7 · Mar 14 (Pi Day) · Mar 21 · Mar 28'],
      )
    case 4:
      return base('Apr 4', '"I work at a factory" — even months ≥ 4: m/m.', ['Also: 4/4, 6/6, 8/8, 10/10, 12/12'])
    case 5:
      return base('May 9', '"9-to-5 at the 7-Eleven" → 5/9.', ['Also: 5/9, 9/5, 7/11, 11/7'])
    case 6:
      return base('Jun 6', '"I work at a factory" — even months ≥ 4: m/m.', ['Also: 4/4, 6/6, 8/8, 10/10, 12/12'])
    case 7:
      return base('Jul 11', '"9-to-5 at the 7-Eleven" → 7/11.', ['Also: 5/9, 9/5, 7/11, 11/7'])
    case 8:
      return base('Aug 8', '"I work at a factory" — even months ≥ 4: m/m.', ['Also: 4/4, 6/6, 8/8, 10/10, 12/12'])
    case 9:
      return base('Sep 5', '"9-to-5 at the 7-Eleven" → 9/5.', ['Also: 5/9, 9/5, 7/11, 11/7'])
    case 10:
      return base('Oct 10', '"I work at a factory" — even months ≥ 4: m/m.', ['Also: 4/4, 6/6, 8/8, 10/10, 12/12'])
    case 11:
      return base(
        'Nov 7',
        '"9-to-5 at the 7-Eleven" → 11/7.',
        ['Alt: Nov 0 (= Oct 31) · also 5/9, 9/5, 7/11, 11/7'],
      )
    case 12:
      return base('Dec 12', '"I work at a factory" — even months ≥ 4: m/m.', ['Also: 4/4, 6/6, 8/8, 10/10, 12/12'])
    default:
      return base(`${monthName(month)} ${date}`, '', [])
  }
}

/* ------------------------------------------------------------------ */
/*  Plan builder                                                       */
/* ------------------------------------------------------------------ */

export function buildGuidedPlan(solution: Solution): GuidedPlan {
  const { date, centuryAnchor, yearDoomsday, monthDoomsday, dayOfWeek, leap } = solution
  const century = Math.floor(date.year / 100)
  const cMod = ((century % 4) + 4) % 4
  const mnemonicDigit = MNEMONIC[cMod]

  const y = ((date.year % 100) + 100) % 100
  const a = Math.floor(y / 12)
  const b = y % 12
  const c = Math.floor(b / 4)
  const abc = a + b + c
  const total = centuryAnchor + abc
  const totalMod = ((total % 7) + 7) % 7

  const offset = date.day - monthDoomsday
  const absOffset = Math.abs(offset)
  const offsetSign = offset >= 0 ? '+' : '−'
  const shifted = ((yearDoomsday + offset) % 7 + 7) % 7

  const centuryAnchorStep: GuidedStep = {
    id: 'centuryAnchor',
    title: 'Century Anchor',
    prompt: `What day is the anchor for the ${century}00s?`,
    working: [
      `Mnemonic: 2 0 5 3`,
      `Each digit is a day (0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat).`,
      `So 2=Tue · 0=Sun · 5=Fri · 3=Wed — repeats every 4 centuries.`,
      `century = ${century}`,
      `${century} mod 4 = ${cMod}`,
      `Pick digit #${cMod + 1} of 2053. Which day is it?`,
    ],
    hiddenWorking: [
      `Digit #${cMod + 1} of 2053 is "${mnemonicDigit}".`,
      `"${mnemonicDigit}" = ${dayAbbr(centuryAnchor)}.`,
    ],
    answer: centuryAnchor,
    valid: ANCHOR_DAYS,
    givenLabel: 'Anchor',
  }

  const yearDoomsdayStep: GuidedStep = {
    id: 'yearDoomsday',
    title: 'Year Doomsday',
    prompt: `What day is the doomsday of ${date.year}?`,
    working: [
      `y = last two digits of ${date.year} = ${y}`,
      `a = ⌊y ÷ 12⌋ = ⌊${y} ÷ 12⌋ = ${a}`,
      `b = y mod 12 = ${y} mod 12 = ${b}`,
      `c = ⌊b ÷ 4⌋ = ⌊${b} ÷ 4⌋ = ${c}`,
      `Shift the anchor by a + b + c = ${a} + ${b} + ${c} = ${abc}.`,
      `${dayAbbr(centuryAnchor)} + ${abc} days = ?`,
    ],
    hiddenWorking: [
      `(${centuryAnchor} + ${abc}) mod 7 = ${total} mod 7 = ${totalMod}.`,
      `${totalMod} = ${dayAbbr(yearDoomsday)}.`,
    ],
    answer: yearDoomsday,
    valid: ALL_DAYS,
    givenLabel: 'Year DD',
  }

  const dayOfWeekStep: GuidedStep = {
    id: 'dayOfWeek',
    title: 'Day of the Week',
    prompt: `So — what day is ${ordinal(date.day)} ${monthName(date.month)} ${date.year}?`,
    working: [],
    hiddenWorking: [],
    answer: dayOfWeek,
    valid: ALL_DAYS,
    givenLabel: 'Answer',
  }

  const offsetWorking = [
    `Target day = ${date.day}. Doomsday date = ${monthDoomsday}.`,
    `offset = ${date.day} − ${monthDoomsday} = ${offset >= 0 ? '+' : ''}${offset}`,
    `${dayAbbr(yearDoomsday)} ${offsetSign} ${absOffset} day${absOffset === 1 ? '' : 's'} = ?`,
  ]

  const offsetHiddenWorking = () => [
    `(${yearDoomsday} ${offsetSign} ${absOffset}) mod 7 = ${shifted}.`,
    `${shifted} = ${DAYS[dayOfWeek]}.`,
  ]

  return {
    steps: [centuryAnchorStep, yearDoomsdayStep, dayOfWeekStep],
    month: monthMnemonic(date.month, leap, monthDoomsday),
    offsetWorking,
    offsetHiddenWorking,
  }
}
