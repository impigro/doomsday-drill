import { Key } from './Key'
import { RANGES } from './ranges'
import type { RangeId } from './ranges'
import styles from './RangeSelector.module.css'

type Props = {
  rangeId: RangeId
  onChange: (id: RangeId) => void
  className?: string
}

export function RangeSelector({ rangeId, onChange, className }: Props) {
  const classes = [styles.group, className].filter(Boolean).join(' ')
  return (
    <div className={classes} role="radiogroup" aria-label="Year range">
      <p className={styles.label}>— Year Range —</p>
      <div className={styles.ranges}>
        {RANGES.map((r) => {
          const isActive = r.id === rangeId
          return (
            <Key
              key={r.id}
              className={styles.rangeKey}
              tone={isActive ? 'correct' : 'default'}
              onClick={() => onChange(r.id)}
              role="radio"
              aria-checked={isActive}
            >
              {r.label}
            </Key>
          )
        })}
      </div>
    </div>
  )
}
