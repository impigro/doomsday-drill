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
            <h3 className={styles.sectionTitle}>Even Months</h3>
            <p className={styles.mnemonic}>“I work at a factory.”</p>
            <p className={styles.note}>
              <span className={styles.hi}>4/4, 6/6, 8/8, 10/10, 12/12</span> — all doomsdays.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Odd Months</h3>
            <p className={styles.mnemonic}>“9-to-5 at the 7-Eleven.”</p>
            <p className={styles.note}>
              <span className={styles.hi}>5/9, 9/5, 7/11, 11/7</span> — all doomsdays.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Jan · Feb · Mar</h3>
            <ul className={styles.list}>
              <li>
                <strong>Jan</strong>
                3rd (common) · <span className={styles.hi}>4th (leap)</span>
              </li>
              <li>
                <strong>Feb</strong>
                28th (common) · <span className={styles.hi}>29th (leap)</span>
              </li>
              <li>
                <strong>Mar</strong>
                always the <span className={styles.hi}>7th</span>
              </li>
            </ul>
            <p className={styles.note}>Bonus: Pi Day (3/14) is also a doomsday.</p>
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
