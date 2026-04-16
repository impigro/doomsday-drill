export type SpeedRunConfig =
  | { kind: 'count'; count: number }
  | { kind: 'time'; seconds: number }
  | { kind: 'challenge' }

export const SPRINT: SpeedRunConfig = { kind: 'count', count: 10 }
export const MARATHON: SpeedRunConfig = { kind: 'time', seconds: 600 }
export const CHALLENGE: SpeedRunConfig = { kind: 'challenge' }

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
