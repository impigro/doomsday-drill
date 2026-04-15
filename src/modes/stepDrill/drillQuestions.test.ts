import { describe, it, expect } from 'vitest'
import { nextQuestion } from './drillQuestions'
import { centuryAnchor } from '@/engine/centuryAnchor'
import { yearDoomsday } from '@/engine/yearDoomsday'
import { dayOfWeek } from '@/engine/dayOfWeek'

function seeded(start: number): () => number {
  let x = start
  return () => {
    x = (x * 9301 + 49297) % 233280
    return x / 233280
  }
}

describe('nextQuestion', () => {
  it('centuryAnchor step limits valid to the 4 anchor days', () => {
    const q = nextQuestion('centuryAnchor', undefined, seeded(1))
    expect(q.step).toBe('centuryAnchor')
    expect([...q.valid].sort()).toEqual([0, 2, 3, 5])
    expect(q.valid.has(q.answer)).toBe(true)
  })

  it('yearDoomsday step accepts all 7 days', () => {
    const q = nextQuestion('yearDoomsday', undefined, seeded(2))
    expect(q.step).toBe('yearDoomsday')
    expect(q.valid.size).toBe(7)
  })

  it('mixed draws from both step types', () => {
    const seen = new Set<string>()
    const rng = seeded(3)
    for (let i = 0; i < 40; i++) seen.add(nextQuestion('mixed', undefined, rng).step)
    expect(seen).toEqual(new Set(['centuryAnchor', 'yearDoomsday']))
  })

  it('answers agree with the engine primitives', () => {
    const rng = seeded(4)
    for (let i = 0; i < 50; i++) {
      const q = nextQuestion('mixed', undefined, rng)
      const match = q.prompt.match(/\b(\d{1,4})(?:00s)?\?/)
      expect(match).not.toBeNull()
      const num = Number(match![1])
      if (q.step === 'centuryAnchor') {
        expect(q.answer).toBe(centuryAnchor(num * 100))
      } else {
        expect(q.answer).toBe(yearDoomsday(num))
      }
    }
  })

  it('doomsday answer also matches a ground-truth date check', () => {
    const q = nextQuestion('yearDoomsday', undefined, seeded(7))
    const year = Number(q.prompt.match(/\d+/)![0])
    // Doomsday is "pi-day" in leap years (Apr 4, Jun 6, Aug 8, Oct 10, Dec 12 also land on it)
    expect(q.answer).toBe(dayOfWeek(year, 4, 4))
  })
})
