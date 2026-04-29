import type { RangeId } from '@/ui/ranges'
import type { SpeedRunConfig } from '@/modes/speedRun/config'
import type { DrillKind } from '@/modes/stepDrill/drillQuestions'

export const HISTORY_CAP = 50

export type StepByStepSession = {
  kind: 'stepByStep'
  rangeId: RangeId
  durationMs: number
  mistakes: number
  endedAt: number
}

export type SpeedRunSession = {
  kind: 'speedRun'
  rangeId: RangeId
  config: SpeedRunConfig
  correct: number
  total: number
  durationMs: number
  endedAt: number
}

export type StepDrillSession = {
  kind: 'stepDrill'
  rangeId: RangeId
  drillKind: DrillKind
  correct: number
  total: number
  bestStreak: number
  durationMs: number
  endedAt: number
}

export type SessionEntry =
  | StepByStepSession
  | SpeedRunSession
  | StepDrillSession

export type StepByStepBest = {
  bestCleanMs: number | null
  totalSolves: number
  cleanSolves: number
}

export type SpeedRunCountBest = {
  bestAllCorrectMs: number | null
  bestCorrect: number
}

export type SpeedRunTimeBest = {
  bestSolves: number
  bestCorrect: number
}

export type StepDrillBest = {
  bestStreak: number
  totalSolves: number
  totalCorrect: number
}

export type Bests = {
  stepByStep: Partial<Record<RangeId, StepByStepBest>>
  speedRunCount: Record<string, SpeedRunCountBest>
  speedRunTime: Record<string, SpeedRunTimeBest>
  stepDrill: Record<string, StepDrillBest>
}

export type Stats = {
  bests: Bests
  history: SessionEntry[]
}

export const EMPTY_STATS: Stats = {
  bests: {
    stepByStep: {},
    speedRunCount: {},
    speedRunTime: {},
    stepDrill: {},
  },
  history: [],
}

export function speedRunCountKey(count: number, rangeId: RangeId): string {
  return `${count}|${rangeId}`
}

export function speedRunTimeKey(seconds: number, rangeId: RangeId): string {
  return `${seconds}|${rangeId}`
}

export function stepDrillKey(drillKind: DrillKind, rangeId: RangeId): string {
  return `${drillKind}|${rangeId}`
}

function applyStepByStep(bests: Bests, s: StepByStepSession): Bests {
  const prev =
    bests.stepByStep[s.rangeId] ??
    ({ bestCleanMs: null, totalSolves: 0, cleanSolves: 0 } satisfies StepByStepBest)
  const clean = s.mistakes === 0
  const nextBestClean =
    clean && (prev.bestCleanMs === null || s.durationMs < prev.bestCleanMs)
      ? s.durationMs
      : prev.bestCleanMs
  return {
    ...bests,
    stepByStep: {
      ...bests.stepByStep,
      [s.rangeId]: {
        bestCleanMs: nextBestClean,
        totalSolves: prev.totalSolves + 1,
        cleanSolves: prev.cleanSolves + (clean ? 1 : 0),
      },
    },
  }
}

function applySpeedRun(bests: Bests, s: SpeedRunSession): Bests {
  if (s.config.kind === 'challenge') return bests
  if (s.config.kind === 'count') {
    const key = speedRunCountKey(s.config.count, s.rangeId)
    const prev =
      bests.speedRunCount[key] ??
      ({ bestAllCorrectMs: null, bestCorrect: 0 } satisfies SpeedRunCountBest)
    const allCorrect = s.correct === s.total && s.total === s.config.count
    const nextBestTime =
      allCorrect && (prev.bestAllCorrectMs === null || s.durationMs < prev.bestAllCorrectMs)
        ? s.durationMs
        : prev.bestAllCorrectMs
    return {
      ...bests,
      speedRunCount: {
        ...bests.speedRunCount,
        [key]: {
          bestAllCorrectMs: nextBestTime,
          bestCorrect: Math.max(prev.bestCorrect, s.correct),
        },
      },
    }
  }
  const key = speedRunTimeKey(s.config.seconds, s.rangeId)
  const prev =
    bests.speedRunTime[key] ??
    ({ bestSolves: 0, bestCorrect: 0 } satisfies SpeedRunTimeBest)
  return {
    ...bests,
    speedRunTime: {
      ...bests.speedRunTime,
      [key]: {
        bestSolves: Math.max(prev.bestSolves, s.total),
        bestCorrect: Math.max(prev.bestCorrect, s.correct),
      },
    },
  }
}

function applyStepDrill(bests: Bests, s: StepDrillSession): Bests {
  const key = stepDrillKey(s.drillKind, s.rangeId)
  const prev =
    bests.stepDrill[key] ??
    ({ bestStreak: 0, totalSolves: 0, totalCorrect: 0 } satisfies StepDrillBest)
  return {
    ...bests,
    stepDrill: {
      ...bests.stepDrill,
      [key]: {
        bestStreak: Math.max(prev.bestStreak, s.bestStreak),
        totalSolves: prev.totalSolves + s.total,
        totalCorrect: prev.totalCorrect + s.correct,
      },
    },
  }
}

export function recordSession(stats: Stats, entry: SessionEntry): Stats {
  let bests = stats.bests
  if (entry.kind === 'stepByStep') bests = applyStepByStep(bests, entry)
  else if (entry.kind === 'speedRun') bests = applySpeedRun(bests, entry)
  else bests = applyStepDrill(bests, entry)
  const history = [entry, ...stats.history].slice(0, HISTORY_CAP)
  return { bests, history }
}
