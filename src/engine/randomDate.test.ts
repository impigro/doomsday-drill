import { describe, it, expect } from 'vitest'
import { randomDate, NORMAL_RANGE } from './randomDate'
import { solve } from './solve'

describe('randomDate', () => {
  it('stays within range and produces valid calendar dates', () => {
    for (let i = 0; i < 500; i++) {
      const d = randomDate()
      expect(d.year).toBeGreaterThanOrEqual(NORMAL_RANGE.min)
      expect(d.year).toBeLessThanOrEqual(NORMAL_RANGE.max)
      expect(d.month).toBeGreaterThanOrEqual(1)
      expect(d.month).toBeLessThanOrEqual(12)
      expect(d.day).toBeGreaterThanOrEqual(1)
      expect(() => solve(d)).not.toThrow()
    }
  })

  it('is deterministic with a seeded rng', () => {
    const seq = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6]
    let i = 0
    const rng = () => seq[i++ % seq.length]
    const a = randomDate({ min: 2000, max: 2000 }, rng)
    i = 0
    const b = randomDate({ min: 2000, max: 2000 }, rng)
    expect(a).toEqual(b)
  })
})
