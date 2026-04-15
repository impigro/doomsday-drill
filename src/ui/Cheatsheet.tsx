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

type MonthRow = {
  month: string
  doom: string
  note?: string
}

const MONTH_DOOMS: MonthRow[] = [
  { month: 'Jan', doom: '3', note: '4 leap' },
  { month: 'Feb', doom: '28', note: '29 leap' },
  { month: 'Mar', doom: '0', note: 'end of Feb' },
  { month: 'Apr', doom: '4' },
  { month: 'May', doom: '9' },
  { month: 'Jun', doom: '6' },
  { month: 'Jul', doom: '11' },
  { month: 'Aug', doom: '8' },
  { month: 'Sep', doom: '5' },
  { month: 'Oct', doom: '10' },
  { month: 'Nov', doom: '0', note: 'Oct 31' },
  { month: 'Dec', doom: '12' },
]

export function Cheatsheet({ open, onClose }: Props) {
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
            <h3 className={styles.sectionTitle}>Month Doomsdays</h3>
            <div className={styles.months}>
              {MONTH_DOOMS.map((m) => (
                <div key={m.month} className={styles.monthRow}>
                  <span className={styles.monthName}>{m.month}</span>
                  <span className={styles.monthDoom}>{m.doom}</span>
                  <span className={styles.monthNote}>{m.note ?? ''}</span>
                </div>
              ))}
            </div>
            <p className={styles.note}>
              <span className={styles.hi}>0</span> = last day of the previous month
              (Mar 0 = Feb 28/29, Nov 0 = Oct 31).
            </p>
            <p className={styles.note}>
              Even months pair up: <span className={styles.hi}>4/4, 6/6, 8/8, 10/10, 12/12</span>
              . Odd months ride the <span className={styles.hi}>9-5 · 7-11</span>{' '}
              (5/9, 9/5, 7/11, 11/7).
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
