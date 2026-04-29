import { DAYS } from '@/engine/dayOfWeek'
import { Key } from '@/ui/Key'
import { Panel } from '@/ui/Panel'
import { formatElapsed } from '@/ui/formatTime'
import type { FinishableConfig } from './config'
import { configLabel } from './config'
import type { RoundResult } from './SpeedRun'
import styles from './Summary.module.css'

const MONTH_ABBR = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const

type Props = {
  results: RoundResult[]
  config: FinishableConfig
  onNext: () => void
}

export function Summary({ results, config, onNext }: Props) {
  const correct = results.filter((r) => r.correct)
  const correctCount = correct.length
  const wrongCount = results.length - correctCount
  const totalMs = results.reduce((sum, r) => sum + r.elapsedMs, 0)
  const fastestMs =
    correct.length === 0 ? null : Math.min(...correct.map((r) => r.elapsedMs))

  const isTimed = config.kind === 'time'
  const scoreBigNumber = isTimed ? results.length : correctCount
  const scoreSuffix = isTimed
    ? results.length === 1 ? 'solve' : 'solves'
    : `/${config.count}`
  const sub = isTimed
    ? results.length === 0
      ? 'no solves'
      : `${correctCount} right · ${wrongCount} wrong`
    : correctCount === results.length && results.length > 0
      ? 'flawless'
      : correctCount === 0
        ? 'keep drilling'
        : `${wrongCount} ${wrongCount === 1 ? 'miss' : 'misses'}`

  return (
    <section className={styles.root}>
      <Panel variant="inset" className={styles.verdict}>
        <p className={styles.verdictHead}>— {configLabel(config)} —</p>
        <h2 className={styles.verdictScore}>
          {scoreBigNumber}
          <span className={styles.scoreOf}>
            {isTimed ? ` ${scoreSuffix}` : scoreSuffix}
          </span>
        </h2>
        <p className={styles.verdictSub}>{sub}</p>
      </Panel>

      <Panel variant="inset">
        <dl className={styles.stats}>
          <div className={styles.statRow}>
            <dt>{isTimed ? 'Session length' : 'Total time'}</dt>
            <dd className={styles.statValue}>
              {formatElapsed(isTimed ? config.seconds * 1000 : totalMs)}
            </dd>
          </div>
          <div className={styles.statRow}>
            <dt>Fastest solve</dt>
            <dd className={styles.statValue}>
              {fastestMs === null ? '—' : formatElapsed(fastestMs)}
            </dd>
          </div>
          <div className={styles.statRow}>
            <dt>Correct / wrong</dt>
            <dd className={styles.statValue}>
              <span className={styles.pos}>{correctCount}</span>
              <span className={styles.sep}> · </span>
              <span className={styles.neg}>{wrongCount}</span>
            </dd>
          </div>
        </dl>
      </Panel>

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
                  {r.correct ? DAYS[r.solution.dayOfWeek].slice(0, 3) : `${DAYS[r.picked].slice(0, 3)}→${DAYS[r.solution.dayOfWeek].slice(0, 3)}`}
                </span>
                <span className={styles.roundTime}>{formatElapsed(r.elapsedMs)}</span>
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
