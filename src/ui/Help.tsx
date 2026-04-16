import { Panel } from './Panel'
import { TopBar } from './TopBar'
import styles from './Help.module.css'

type Props = {
  onExit: () => void
}

export function Help({ onExit }: Props) {
  return (
    <Panel className={styles.root}>
      <TopBar label="How to Solve" onBack={onExit} />
      <div className={styles.body}>
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>The Doomsday Algorithm</h3>
          <p className={styles.note}>
            Every year has a weekday called its <span className={styles.accent}>doomsday</span> —
            the day of the week that certain easy-to-remember dates always
            fall on. Once you know the doomsday, you can find the weekday of
            any date in that year.
          </p>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>The 4 Steps</h3>
          <ol className={styles.stepList}>
            <li className={styles.stepRow}>
              <span className={styles.stepNum}>1</span>
              <p>
                <strong>Century Anchor.</strong> Every century has a fixed anchor day
                that repeats every 400 years. Take the century number mod 4 and
                look it up: 0 = Tue, 1 = Sun, 2 = Fri, 3 = Wed.
                <br />
                <span className={styles.example}>
                  2000s → 20 mod 4 = 0 → Tuesday
                </span>
              </p>
            </li>
            <li className={styles.stepRow}>
              <span className={styles.stepNum}>2</span>
              <p>
                <strong>Year Doomsday.</strong> Take the last two digits of the year
                (call it <span className={styles.accent}>y</span>). Compute:
                <br />
                <span className={styles.accent}>a</span> = y ÷ 12 (keep the whole
                part)
                <br />
                <span className={styles.accent}>b</span> = y mod 12
                <br />
                <span className={styles.accent}>c</span> = b ÷ 4 (keep the whole
                part)
                <br />
                Then: <span className={styles.accent}>(anchor + a + b + c) mod 7</span> = doomsday
                <br />
                <span className={styles.example}>
                  2025 → y=25, a=2, b=1, c=0 → (Tue + 3) mod 7 = Fri
                </span>
              </p>
            </li>
            <li className={styles.stepRow}>
              <span className={styles.stepNum}>3</span>
              <p>
                <strong>Month Doomsday.</strong> Each month has a date that always
                falls on the year's doomsday:
                <br />
                Even months ≥ 4: the month number itself (4/4, 6/6, 8/8, 10/10, 12/12)
                <br />
                Odd months: "9-to-5 at 7-Eleven" (5/9, 9/5, 7/11, 11/7)
                <br />
                Jan: 3rd (4th in leap years) · Feb: 28th (29th in leap) · Mar: 7th
              </p>
            </li>
            <li className={styles.stepRow}>
              <span className={styles.stepNum}>4</span>
              <p>
                <strong>Count the offset.</strong> Subtract the month's doomsday date
                from your target date. Add that offset to the year's doomsday and
                take mod 7. That's your answer.
                <br />
                <span className={styles.example}>
                  Apr 16 → doomsday date = 4, offset = 16 − 4 = 12, (Fri + 12) mod 7 = Wed
                </span>
              </p>
            </li>
          </ol>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>What Is Mod?</h3>
          <p className={styles.note}>
            "Mod" (short for modulo) gives you the <em>remainder</em> after
            division. When we say "mod 7" we mean: divide by 7 and keep
            only the remainder.
          </p>
          <div className={styles.formula}>
            10 mod 7 = <span className={styles.hi}>3</span> &nbsp;(7 goes into 10 once, remainder 3)
            <br />
            14 mod 7 = <span className={styles.hi}>0</span> &nbsp;(7 goes into 14 exactly twice)
            <br />
            3 mod 7 = <span className={styles.hi}>3</span> &nbsp;(7 doesn't go into 3 at all)
            <br />
            25 mod 7 = <span className={styles.hi}>4</span> &nbsp;(7 × 3 = 21, remainder 4)
          </div>
          <p className={styles.note}>
            Because there are 7 days in a week, mod 7 wraps any number back
            into the 0–6 range — exactly the day-of-week numbers:
            Sun = 0, Mon = 1, … Sat = 6.
          </p>
          <p className={styles.note}>
            Quick trick: instead of dividing, just keep subtracting 7 until
            you're below 7. That's your answer.
          </p>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Game Modes</h3>
          <ul className={styles.modeList}>
            <li>
              <strong>Guided</strong> — Learn each step with explanations shown
              as you go.
            </li>
            <li>
              <strong>Step by Step</strong> — Solve a full date, one step at a
              time, with no peeking.
            </li>
            <li>
              <strong>Speed Trials</strong> — Race against the clock or a solve
              count. Sprint, Marathon, Challenge, or Custom.
            </li>
            <li>
              <strong>Step Drill</strong> — Grind a single step (century anchor,
              year doomsday, arithmetic) until it's automatic.
            </li>
          </ul>
        </section>
      </div>
    </Panel>
  )
}
