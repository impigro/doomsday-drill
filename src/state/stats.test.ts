import { describe, expect, it } from 'vitest'
import { SPRINT, MARATHON } from '@/modes/speedRun/config'
import {
  EMPTY_STATS,
  HISTORY_CAP,
  recordSession,
  speedRunCountKey,
  speedRunTimeKey,
  stepDrillKey,
} from './stats'
import type { SessionEntry } from './stats'

describe('recordSession', () => {
  it('records a clean StepByStep solve as the new best', () => {
    const entry: SessionEntry = {
      kind: 'stepByStep',
      rangeId: 'normal',
      durationMs: 5000,
      mistakes: 0,
      endedAt: 1,
    }
    const next = recordSession(EMPTY_STATS, entry)
    expect(next.bests.stepByStep.normal).toEqual({
      bestCleanMs: 5000,
      totalSolves: 1,
      cleanSolves: 1,
    })
    expect(next.history).toEqual([entry])
  })

  it('does not update bestCleanMs for a solve with mistakes', () => {
    const clean: SessionEntry = {
      kind: 'stepByStep',
      rangeId: 'normal',
      durationMs: 5000,
      mistakes: 0,
      endedAt: 1,
    }
    const slip: SessionEntry = {
      kind: 'stepByStep',
      rangeId: 'normal',
      durationMs: 3000,
      mistakes: 2,
      endedAt: 2,
    }
    const after = recordSession(recordSession(EMPTY_STATS, clean), slip)
    expect(after.bests.stepByStep.normal).toEqual({
      bestCleanMs: 5000,
      totalSolves: 2,
      cleanSolves: 1,
    })
  })

  it('keeps the fastest clean time when a slower clean arrives', () => {
    const fast: SessionEntry = {
      kind: 'stepByStep',
      rangeId: 'normal',
      durationMs: 4000,
      mistakes: 0,
      endedAt: 1,
    }
    const slow: SessionEntry = {
      kind: 'stepByStep',
      rangeId: 'normal',
      durationMs: 9000,
      mistakes: 0,
      endedAt: 2,
    }
    const after = recordSession(recordSession(EMPTY_STATS, fast), slow)
    expect(after.bests.stepByStep.normal?.bestCleanMs).toBe(4000)
  })

  it('records a flawless Speed Run Sprint as the best time', () => {
    const entry: SessionEntry = {
      kind: 'speedRun',
      rangeId: 'normal',
      config: SPRINT,
      correct: 10,
      total: 10,
      durationMs: 30_000,
      endedAt: 1,
    }
    const next = recordSession(EMPTY_STATS, entry)
    const key = speedRunCountKey(10, 'normal')
    expect(next.bests.speedRunCount[key]).toEqual({
      bestAllCorrectMs: 30_000,
      bestCorrect: 10,
    })
  })

  it('ignores Sprint time when not all correct', () => {
    const entry: SessionEntry = {
      kind: 'speedRun',
      rangeId: 'normal',
      config: SPRINT,
      correct: 9,
      total: 10,
      durationMs: 20_000,
      endedAt: 1,
    }
    const next = recordSession(EMPTY_STATS, entry)
    const key = speedRunCountKey(10, 'normal')
    expect(next.bests.speedRunCount[key]).toEqual({
      bestAllCorrectMs: null,
      bestCorrect: 9,
    })
  })

  it('records Marathon bests as max solves and max correct', () => {
    const first: SessionEntry = {
      kind: 'speedRun',
      rangeId: 'normal',
      config: MARATHON,
      correct: 18,
      total: 20,
      durationMs: 600_000,
      endedAt: 1,
    }
    const second: SessionEntry = {
      kind: 'speedRun',
      rangeId: 'normal',
      config: MARATHON,
      correct: 25,
      total: 25,
      durationMs: 600_000,
      endedAt: 2,
    }
    const after = recordSession(recordSession(EMPTY_STATS, first), second)
    const key = speedRunTimeKey(600, 'normal')
    expect(after.bests.speedRunTime[key]).toEqual({
      bestSolves: 25,
      bestCorrect: 25,
    })
  })

  it('accumulates Step Drill totals and tracks best streak', () => {
    const first: SessionEntry = {
      kind: 'stepDrill',
      rangeId: 'normal',
      drillKind: 'centuryAnchor',
      correct: 8,
      total: 10,
      bestStreak: 5,
      durationMs: 60_000,
      endedAt: 1,
    }
    const second: SessionEntry = {
      kind: 'stepDrill',
      rangeId: 'normal',
      drillKind: 'centuryAnchor',
      correct: 7,
      total: 7,
      bestStreak: 3,
      durationMs: 40_000,
      endedAt: 2,
    }
    const after = recordSession(recordSession(EMPTY_STATS, first), second)
    const key = stepDrillKey('centuryAnchor', 'normal')
    expect(after.bests.stepDrill[key]).toEqual({
      bestStreak: 5,
      totalSolves: 17,
      totalCorrect: 15,
    })
  })

  it('caps history at HISTORY_CAP and keeps most recent first', () => {
    const mk = (i: number): SessionEntry => ({
      kind: 'stepByStep',
      rangeId: 'normal',
      durationMs: 1000 + i,
      mistakes: 0,
      endedAt: i,
    })
    let s = EMPTY_STATS
    for (let i = 0; i < HISTORY_CAP + 5; i++) s = recordSession(s, mk(i))
    expect(s.history).toHaveLength(HISTORY_CAP)
    expect(s.history[0].endedAt).toBe(HISTORY_CAP + 4)
    expect(s.history[s.history.length - 1].endedAt).toBe(5)
  })
})
