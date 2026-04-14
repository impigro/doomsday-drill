import { describe, it, expect } from 'vitest'
import { dayOfWeek, DAYS } from './dayOfWeek'

describe('dayOfWeek', () => {
  it('knows 2000-01-01 was a Saturday', () => {
    expect(DAYS[dayOfWeek(2000, 1, 1)]).toBe('Saturday')
  })

  it('knows 1969-07-20 was a Sunday', () => {
    expect(DAYS[dayOfWeek(1969, 7, 20)]).toBe('Sunday')
  })
})
