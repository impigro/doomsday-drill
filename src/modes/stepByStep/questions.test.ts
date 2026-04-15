import { describe, it, expect } from 'vitest'
import { buildQuestions } from './questions'
import { solve } from '@/engine/solve'

describe('buildQuestions', () => {
  const solution = solve({ year: 1969, month: 7, day: 20 })
  const qs = buildQuestions(solution)

  it('produces 3 questions in the expected order', () => {
    expect(qs.map((q) => q.id)).toEqual(['centuryAnchor', 'yearDoomsday', 'dayOfWeek'])
  })

  it('answers match the solution', () => {
    expect(qs[0].answer).toBe(solution.centuryAnchor)
    expect(qs[1].answer).toBe(solution.yearDoomsday)
    expect(qs[2].answer).toBe(solution.dayOfWeek)
  })

  it('anchor step only allows the 4 anchor days', () => {
    expect([...qs[0].valid].sort()).toEqual([0, 2, 3, 5])
  })

  it('year and day-of-week steps allow all 7 days', () => {
    expect(qs[1].valid.size).toBe(7)
    expect(qs[2].valid.size).toBe(7)
  })

  it("every question's answer is in its valid set", () => {
    for (const q of qs) {
      expect(q.valid.has(q.answer)).toBe(true)
    }
  })
})
