import { DAYS } from '@/engine/dayOfWeek'
import type { DayIndex } from '@/engine/dayOfWeek'
import type { Solution } from '@/engine/solve'
import { Key } from '@/ui/Key'
import { Panel } from '@/ui/Panel'
import {
  CHALLENGE_START_SEC,
  CHALLENGE_GAIN_SEC,
  CHALLENGE_PENALTY_SEC,
  CHALLENGE_DECAY,
} from './config'
import styles from './Summary.module.css'
import curveStyles from './ChallengeSummary.module.css'

const MONTH_ABBR = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const

export type ChallengeRoundResult = {
  solution: Solution
  picked: DayIndex
  correct: boolean
  deltaSec: number
}

type Props = {
  results: ChallengeRoundResult[]
  onNext: () => void
}

export function ChallengeSummary({ results, onNext }: Props) {
  const correctCount = results.filter((r) => r.correct).length
  const wrongCount = results.length - correctCount
  const totalGained = results
    .filter((r) => r.correct)
    .reduce((s, r) => s + r.deltaSec, 0)
  const totalLost = results
    .filter((r) => !r.correct)
    .reduce((s, r) => s + Math.abs(r.deltaSec), 0)

  // Build the time curve for the SVG
  const curve: number[] = [CHALLENGE_START_SEC]
  let t = CHALLENGE_START_SEC
  for (const r of results) {
    t = Math.max(0, t + r.deltaSec)
    curve.push(t)
  }
  const maxT = Math.max(...curve, CHALLENGE_START_SEC)

  // Longest streak
  let streak = 0
  let bestStreak = 0
  for (const r of results) {
    if (r.correct) {
      streak++
      if (streak > bestStreak) bestStreak = streak
    } else {
      streak = 0
    }
  }

  // Decay schedule preview (how many turns until values are shown)
  const decaySteps = Math.min(results.length, 8)

  return (
    <section className={styles.root}>
      <Panel variant="inset" className={styles.verdict}>
        <p className={styles.verdictHead}>— challenge —</p>
        <h2 className={styles.verdictScore}>
          {results.length}
          <span className={styles.scoreOf}>
            {results.length === 1 ? ' solve' : ' solves'}
          </span>
        </h2>
        <p className={styles.verdictSub}>
          {correctCount === results.length && results.length > 0
            ? 'flawless'
            : wrongCount === 0
              ? 'no misses'
              : `${correctCount} right · ${wrongCount} wrong`}
        </p>
      </Panel>

      <Panel variant="inset">
        <dl className={styles.stats}>
          <div className={styles.statRow}>
            <dt>Correct / wrong</dt>
            <dd className={styles.statValue}>
              <span className={styles.pos}>{correctCount}</span>
              <span className={styles.sep}> · </span>
              <span className={styles.neg}>{wrongCount}</span>
            </dd>
          </div>
          <div className={styles.statRow}>
            <dt>Time gained</dt>
            <dd className={styles.statValue}>
              <span className={styles.pos}>+{totalGained.toFixed(0)}s</span>
            </dd>
          </div>
          <div className={styles.statRow}>
            <dt>Time lost</dt>
            <dd className={styles.statValue}>
              <span className={styles.neg}>−{totalLost.toFixed(0)}s</span>
            </dd>
          </div>
          <div className={styles.statRow}>
            <dt>Best streak</dt>
            <dd className={styles.statValue}>{bestStreak}</dd>
          </div>
        </dl>
      </Panel>

      {/* Decay curve */}
      {curve.length > 1 && (
        <Panel variant="inset" className={curveStyles.curvePanel}>
          <p className={curveStyles.curveTitle}>Time Remaining</p>
          <svg
            className={curveStyles.svg}
            viewBox={`0 0 ${curve.length - 1} ${maxT}`}
            preserveAspectRatio="none"
          >
            <polyline
              className={curveStyles.line}
              points={curve
                .map((v, i) => `${i},${maxT - v}`)
                .join(' ')}
              fill="none"
            />
            {/* Start line */}
            <line
              x1={0}
              y1={maxT - CHALLENGE_START_SEC}
              x2={curve.length - 1}
              y2={maxT - CHALLENGE_START_SEC}
              className={curveStyles.baseline}
            />
          </svg>
          <div className={curveStyles.curveLabels}>
            <span>0</span>
            <span>{results.length}</span>
          </div>
        </Panel>
      )}

      {/* Decay schedule */}
      {decaySteps > 0 && (
        <Panel variant="inset" className={curveStyles.decayPanel}>
          <p className={curveStyles.curveTitle}>Decay Schedule</p>
          <div className={curveStyles.decayGrid}>
            <span className={curveStyles.decayHead}>Turn</span>
            <span className={curveStyles.decayHead}>Gain</span>
            <span className={curveStyles.decayHead}>Penalty</span>
            {Array.from({ length: decaySteps }).map((_, i) => {
              const gain = CHALLENGE_GAIN_SEC * Math.pow(CHALLENGE_DECAY, i)
              const pen = CHALLENGE_PENALTY_SEC * Math.pow(CHALLENGE_DECAY, i)
              return (
                <div key={i} className={curveStyles.decayRow}>
                  <span className={curveStyles.decayIdx}>{i + 1}</span>
                  <span className={curveStyles.decayGain}>+{gain.toFixed(1)}s</span>
                  <span className={curveStyles.decayPen}>−{pen.toFixed(1)}s</span>
                </div>
              )
            })}
          </div>
        </Panel>
      )}

      {/* Round log */}
      <Panel variant="inset">
        <ol className={styles.rounds}>
          {results.map((r, i) => {
            const { date } = r.solution
            return (
              <li key={i} className={r.correct ? styles.roundOk : styles.roundBad}>
                <span className={styles.roundIdx}>{i + 1}</span>
                <span className={styles.roundDate}>
                  {date.day} {MONTH_ABBR[date.month - 1]} {date.year}
                </span>
                <span className={styles.roundDay}>
                  {r.correct
                    ? DAYS[r.solution.dayOfWeek].slice(0, 3)
                    : `${DAYS[r.picked].slice(0, 3)}→${DAYS[r.solution.dayOfWeek].slice(0, 3)}`}
                </span>
                <span className={styles.roundTime}>
                  {r.correct ? '+' : '−'}{Math.abs(r.deltaSec).toFixed(0)}s
                </span>
              </li>
            )
          })}
        </ol>
      </Panel>

      <Key className={styles.next} onClick={onNext}>
        Again ›
      </Key>
    </section>
  )
}
