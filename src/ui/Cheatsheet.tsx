import { useEffect } from 'react'
import { playSound } from '@/audio/sounds'
import styles from './Cheatsheet.module.css'

type Props = {
  open: boolean
  onClose: () => void
}

const CENTURY_ANCHORS: [string, string][] = [
  ['1700s / 2100s', 'Sunday'],
  ['1800s / 2200s', 'Friday'],
  ['1900s / 2300s', 'Wednesday'],
  ['2000s / 2400s', 'Tuesday'],
]

type Chip = { doom: string; label: string }

const PAIR_CHIPS: Chip[] = [
  { doom: '4/4', label: 'Apr' },
  { doom: '6/6', label: 'Jun' },
  { doom: '8/8', label: 'Aug' },
  { doom: '10/10', label: 'Oct' },
  { doom: '12/12', label: 'Dec' },
]

const IMPAIR_CHIPS: Chip[] = [
  { doom: '5/9', label: 'May' },
  { doom: '9/5', label: 'Sep' },
  { doom: '7/11', label: 'Jul' },
  { doom: '11/7', label: 'Nov' },
]

type LeapRow = { month: string; common: string; leap: string }

const LEAP_ROWS: LeapRow[] = [
  { month: 'Jan', common: '3', leap: '4' },
  { month: 'Feb', common: '28', leap: '29' },
  { month: 'Mar', common: '0', leap: '0' },
]

export function Cheatsheet({ open, onClose }: Props) {
  useEffect(() => {
    if (open) playSound('page')
  }, [open])
  const classes = [styles.overlay, open ? styles.open : ''].filter(Boolean).join(' ')
  return (
    <div
      className={classes}
      onClick={onClose}
      aria-hidden={!open}
      role="presentation"
    >
      <aside
        className={styles.drawer}
        role="dialog"
        aria-label="Cheatsheet"
        aria-modal="true"
      >
        <header className={styles.header}>
          <h2 className={styles.title}>Cheatsheet</h2>
          <span className={styles.dismiss}>tap to close</span>
        </header>

        <div className={styles.body}>
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Century Anchors</h3>
            <div className={styles.grid}>
              {CENTURY_ANCHORS.map(([c, d]) => (
                <div key={c} style={{ display: 'contents' }}>
                  <span className={styles.gridLabel}>{c}</span>
                  <span className={styles.gridValue}>{d}</span>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Pair Months</h3>
            <p className={styles.mnemonic}>“I work at a factory.”</p>
            <div className={styles.chipRow}>
              {PAIR_CHIPS.map((c) => (
                <div key={c.label} className={styles.chip}>
                  <span className={styles.chipDoom}>{c.doom}</span>
                  <span className={styles.chipLabel}>{c.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Impair Months</h3>
            <p className={styles.mnemonic}>“9-to-5 at the 7-Eleven.”</p>
            <div className={styles.chipRow}>
              {IMPAIR_CHIPS.map((c) => (
                <div key={c.label} className={styles.chip}>
                  <span className={styles.chipDoom}>{c.doom}</span>
                  <span className={styles.chipLabel}>{c.label}</span>
                </div>
              ))}
            </div>
            <p className={styles.note}>
              Nov alt: <span className={styles.hi}>0</span> (= Oct 31).
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Leap-Sensitive Months</h3>
            <div className={styles.leapGrid}>
              <span className={styles.leapHead} />
              <span className={styles.leapHead}>common</span>
              <span className={styles.leapHead}>leap</span>
              {LEAP_ROWS.map((r) => (
                <div key={r.month} className={styles.leapRowGroup}>
                  <span className={styles.leapMonth}>{r.month}</span>
                  <span className={styles.leapVal}>{r.common}</span>
                  <span className={styles.leapVal}>{r.leap}</span>
                </div>
              ))}
            </div>
            <p className={styles.note}>
              <span className={styles.hi}>0</span> = last day of the prior month.
              Mar 0 rides Feb's doomsday (28 or 29).
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Year Doomsday</h3>
            <p className={styles.formula}>
              y = last two digits of year
              <br />
              <span className={styles.accent}>a</span> = y ÷ 12 (quotient)
              <br />
              <span className={styles.accent}>b</span> = y mod 12
              <br />
              <span className={styles.accent}>c</span> = b ÷ 4 (quotient)
              <span className={styles.final}>doom = (anchor + a + b + c) mod 7</span>
            </p>
          </section>
        </div>
      </aside>
    </div>
  )
}
