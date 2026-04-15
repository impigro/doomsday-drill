import type { DayIndex } from '@/engine/dayOfWeek'
import type { Solution } from '@/engine/solve'

export type StepId = 'centuryAnchor' | 'yearDoomsday' | 'dayOfWeek'

export type Question = {
  id: StepId
  title: string
  prompt: string
  answer: DayIndex
  /** Which day values are valid choices for this step. Others render greyed out. */
  valid: ReadonlySet<DayIndex>
}

const ALL_DAYS: ReadonlySet<DayIndex> = new Set<DayIndex>([0, 1, 2, 3, 4, 5, 6])
const ANCHOR_DAYS: ReadonlySet<DayIndex> = new Set<DayIndex>([0, 2, 3, 5])

export function buildQuestions(solution: Solution): Question[] {
  const century = Math.floor(solution.date.year / 100)
  return [
    {
      id: 'centuryAnchor',
      title: 'Century Anchor',
      prompt: `Anchor day for the ${century}00s?`,
      answer: solution.centuryAnchor,
      valid: ANCHOR_DAYS,
    },
    {
      id: 'yearDoomsday',
      title: 'Year Doomsday',
      prompt: `Doomsday for ${solution.date.year}?`,
      answer: solution.yearDoomsday,
      valid: ALL_DAYS,
    },
    {
      id: 'dayOfWeek',
      title: 'Day of the Week',
      prompt: `What day of the week?`,
      answer: solution.dayOfWeek,
      valid: ALL_DAYS,
    },
  ]
}
