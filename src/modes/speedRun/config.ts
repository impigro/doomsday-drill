export type SpeedRunConfig =
  | { kind: 'count'; count: number }
  | { kind: 'time'; seconds: number }
  | { kind: 'challenge' }

/** Configs handled by the count/time SpeedRun loop. Challenge has its own component. */
export type FinishableConfig = Exclude<SpeedRunConfig, { kind: 'challenge' }>

export const SPRINT = { kind: 'count', count: 10 } as const satisfies SpeedRunConfig
export const MARATHON = { kind: 'time', seconds: 600 } as const satisfies SpeedRunConfig
export const CHALLENGE = { kind: 'challenge' } as const satisfies SpeedRunConfig

export const CHALLENGE_START_SEC = 300
export const CHALLENGE_GAIN_SEC = 30
export const CHALLENGE_PENALTY_SEC = 45
export const CHALLENGE_DECAY = 0.9

export const COUNT_MIN = 3
export const COUNT_MAX = 99
export const TIME_MIN_SEC = 60
export const TIME_MAX_SEC = 60 * 60

export function configLabel(config: SpeedRunConfig): string {
  if (config.kind === 'count') return `${config.count} solves`
  if (config.kind === 'challenge') return 'challenge'
  const minutes = Math.round(config.seconds / 60)
  return `${minutes} min`
}
