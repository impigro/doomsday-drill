import type { Solution } from '@/engine/solve'
import { DAYS } from '@/engine/dayOfWeek'
import { Key } from '@/ui/Key'
import { Panel } from '@/ui/Panel'
import { formatElapsed } from '@/ui/formatTime'
import { monthName, ordinal } from './formatDate'
import styles from './Summary.module.css'

type Props = {
  solution: Solution
  elapsedMs: number
  mistakes: number
  onNext: () => void
}

export function Summary({ solution, elapsedMs, mistakes, onNext }: Props) {
  const { date, centuryAnchor, yearDoomsday, monthDoomsday, dayOfWeek, leap } = solution
  const century = Math.floor(date.year / 100)
  const offset = date.day - monthDoomsday
  const mistakeLabel =
    mistakes === 0 ? 'clean solve' : `${mistakes} ${mistakes === 1 ? 'slip' : 'slips'}`

  return (
    <section className={styles.root}>
      <Panel variant="inset" className={styles.verdict}>
        <p className={styles.verdictHead}>
          — {date.day} {monthName(date.month)} {date.year} —
        </p>
        <h2 className={styles.verdictDay}>
          {DAYS[dayOfWeek]}
          {leap ? <span className={styles.leap}>leap</span> : null}
        </h2>
        <p className={styles.stats}>
          <span className={styles.time}>{formatElapsed(elapsedMs)}</span>
          <span className={styles.sep} aria-hidden="true">
            ·
          </span>
          <span className={mistakes === 0 ? styles.clean : styles.mistakes}>
            {mistakeLabel}
          </span>
        </p>
      </Panel>

      <Panel variant="inset">
        <ol className={styles.breakdown}>
          <li>
            <span className={styles.stepLabel}>Century anchor ({century}00s)</span>
            <span className={styles.stepValue}>{DAYS[centuryAnchor].toUpperCase()}</span>
          </li>
          <li>
            <span className={styles.stepLabel}>Year doomsday ({date.year})</span>
            <span className={styles.stepValue}>{DAYS[yearDoomsday].toUpperCase()}</span>
          </li>
          <li>
            <span className={styles.stepLabel}>
              Month doomsday ({monthName(date.month)})
            </span>
            <span className={styles.stepValue}>{ordinal(monthDoomsday)}</span>
          </li>
          <li>
            <span className={styles.stepLabel}>
              Offset ({date.day} − {monthDoomsday})
            </span>
            <span className={styles.stepValue}>
              {offset >= 0 ? '+' : ''}
              {offset}
            </span>
          </li>
        </ol>
      </Panel>

      <Key className={styles.next} onClick={onNext}>
        Next ›
      </Key>
    </section>
  )
}
