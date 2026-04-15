import { describe, it, expect } from 'vitest'
import { isLeapYear } from './leapYear'

describe('isLeapYear', () => {
  it.each([
    [2000, true],
    [2400, true],
    [2024, true],
    [1900, false],
    [2100, false],
    [2023, false],
    [0, true],
  ])('year %i → %s', (year, expected) => {
    expect(isLeapYear(year)).toBe(expected)
  })
})
