import { useCallback, useMemo, useState } from 'react'
import type { DayIndex } from '@/engine/dayOfWeek'
import { DAYS } from '@/engine/dayOfWeek'
import { solve } from '@/engine/solve'
import type { Solution } from '@/engine/solve'
import { randomDate } from '@/engine/randomDate'
import type { YearRange } from '@/engine/randomDate'
import { playSound } from '@/audio/sounds'
import { Cheatsheet } from '@/ui/Cheatsheet'
import { DateDisplay } from '@/ui/DateDisplay'
import { Key } from '@/ui/Key'
import { Panel } from '@/ui/Panel'
import { TopBar } from '@/ui/TopBar'
import { buildGuidedPlan } from './guidedSteps'
import type { GuidedStep, MonthMnemonic } from './guidedSteps'
import { monthName, ordinal } from '@/modes/stepByStep/formatDate'
import styles from './Guided.module.css'

const GUIDED_RANGE: YearRange = { min: 1500, max: 2100 }
const ROMAN = ['I', 'II', 'III']

const DAY_GRID: { value: DayIndex; label: string }[] = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
]

type Props = { onExit: () => void }
type Phase = 'working' | 'answered' | 'done'

export function Guided({ onExit }: Props) {
  const [solution, setSolution] = useState(() => solve(randomDate(GUIDED_RANGE)))
  const plan = useMemo(() => buildGuidedPlan(solution), [solution])

  const [stepIndex, setStepIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('working')
  const [wrong, setWrong] = useState<Set<DayIndex>>(() => new Set())
  const [showMonth, setShowMonth] = useState(false)
  const [showAlt, setShowAlt] = useState(false)
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false)

  const step = plan.steps[stepIndex]
  const isLast = stepIndex === plan.steps.length - 1
  const solvedSteps = plan.steps.slice(0, stepIndex)

  const showAnswer = useCallback(() => {
    playSound('page')
    setPhase('answered')
  }, [])

  const handlePick = useCallback(
    (value: DayIndex) => {
      if (phase !== 'working') return
      if (!step.valid.has(value)) return
      if (wrong.has(value)) return
      if (value === step.answer) {
        playSound('correct')
        setPhase('answered')
      } else {
        playSound('wrong')
        setWrong((prev) => new Set(prev).add(value))
      }
    },
    [phase, step, wrong],
  )

  const advance = useCallback(() => {
    if (isLast) {
      setPhase('done')
      return
    }
    setStepIndex((i) => i + 1)
    setPhase('working')
    setWrong(new Set())
  }, [isLast])

  const nextRound = useCallback(() => {
    setStepIndex(0)
    setPhase('working')
    setWrong(new Set())
    setShowMonth(false)
    setShowAlt(false)
    setSolution(solve(randomDate(GUIDED_RANGE)))
  }, [])

  if (phase === 'done') {
    return (
      <>
        <Panel className={styles.root}>
          <TopBar
            label="Guided"
            onBack={onExit}
            onCheatsheet={() => setCheatsheetOpen(true)}
          />
          <GuidedSummary solution={solution} onNext={nextRound} />
        </Panel>
        <Cheatsheet open={cheatsheetOpen} onClose={() => setCheatsheetOpen(false)} />
      </>
    )
  }

  const isStep3 = step.id === 'dayOfWeek'
  const answerRevealed = phase === 'answered'

  return (
    <>
      <Panel className={styles.root}>
        <TopBar
          label="Guided"
          onBack={onExit}
          onCheatsheet={() => setCheatsheetOpen(true)}
        />

        <div className={styles.game}>
          <div className={styles.stepRow}>
            <div className={styles.progress}>
              {plan.steps.map((s, i) => (
                <span
                  key={s.id}
                  className={[
                    styles.pip,
                    i < stepIndex ? styles.pipDone : '',
                    i === stepIndex ? styles.pipActive : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                />
              ))}
            </div>
            <span className={styles.stepCount}>
              Step {stepIndex + 1} / {plan.steps.length}
            </span>
          </div>

          <DateDisplay
            year={solution.date.year}
            month={solution.date.month}
            day={solution.date.day}
          />

          {solvedSteps.length > 0 && (
            <div className={styles.chipRow}>
              {solvedSteps.map((s) => (
                <span key={s.id} className={styles.chip}>
                  <span className={styles.chipLabel}>{s.givenLabel}</span>
                  <span className={styles.chipValue}>{dayAbbrOf(s.answer)}</span>
                </span>
              ))}
            </div>
          )}

          <div className={styles.question}>
            <p className={styles.stepLabel}>
              — {ROMAN[stepIndex]} — {step.title} —
            </p>
            <h2 className={styles.prompt}>{step.prompt}</h2>
          </div>

          <div className={styles.notebook}>
            <div className={styles.notebookInner}>
              {step.working.length > 0 && (
                <ul className={styles.workingLines}>
                  {step.working.map((line, i) => (
                    <li key={i} className={styles.workingLine}>
                      {line}
                    </li>
                  ))}
                </ul>
              )}

              {isStep3 && (
                <MonthMnemonicBlock
                  mnemonic={plan.month}
                  open={showMonth}
                  onOpen={() => {
                    playSound('page')
                    setShowMonth(true)
                  }}
                  altOpen={showAlt}
                  onToggleAlt={() => setShowAlt((v) => !v)}
                />
              )}

              {isStep3 && showMonth && (
                <ul className={styles.workingLines}>
                  {plan.offsetWorking.map((line, i) => (
                    <li key={i} className={styles.workingLine}>
                      {line}
                    </li>
                  ))}
                </ul>
              )}

              {answerRevealed && (
                <>
                  <ul className={styles.workingLines}>
                    {(isStep3 ? plan.offsetHiddenWorking() : step.hiddenWorking).map(
                      (line, i) => (
                        <li key={i} className={styles.workingLine}>
                          {line}
                        </li>
                      ),
                    )}
                  </ul>
                  <div className={styles.answerReveal}>
                    <span className={styles.answerLabel}>Answer</span>
                    <span className={styles.answerValue}>{dayAbbrOf(step.answer)}</span>
                  </div>
                </>
              )}

              {!answerRevealed && (
                <button
                  type="button"
                  className={styles.showAnswerBtn}
                  onClick={showAnswer}
                  disabled={isStep3 && !showMonth}
                >
                  Show answer ›
                </button>
              )}
            </div>
          </div>

          <DayPicker
            step={step}
            wrong={wrong}
            phase={phase}
            onPick={handlePick}
          />

          <div className={styles.actions}>
            {answerRevealed && (
              <Key className={styles.action} tone="correct" onClick={advance} silent>
                {isLast ? 'See summary ›' : 'Continue ›'}
              </Key>
            )}
          </div>
        </div>
      </Panel>
      <Cheatsheet open={cheatsheetOpen} onClose={() => setCheatsheetOpen(false)} />
    </>
  )
}

/* ── Day picker ─────────────────────────────────────────────────── */

function DayPicker({
  step,
  wrong,
  phase,
  onPick,
}: {
  step: GuidedStep
  wrong: Set<DayIndex>
  phase: Phase
  onPick: (v: DayIndex) => void
}) {
  return (
    <div className={styles.dayGrid}>
      {DAY_GRID.map(({ value, label }) => {
        const isValid = step.valid.has(value)
        const isWrong = wrong.has(value)
        const isCorrect = phase === 'answered' && value === step.answer
        const tone = isCorrect ? 'correct' : isWrong ? 'wrong' : !isValid ? 'dim' : 'default'
        return (
          <Key
            key={value}
            className={styles.option}
            tone={tone}
            silent
            onClick={() => onPick(value)}
            disabled={!isValid || isWrong || phase === 'answered'}
          >
            {label}
          </Key>
        )
      })}
    </div>
  )
}

/* ── Month-doomsday sub-block ──────────────────────────────────── */

function MonthMnemonicBlock({
  mnemonic,
  open,
  onOpen,
  altOpen,
  onToggleAlt,
}: {
  mnemonic: MonthMnemonic
  open: boolean
  onOpen: () => void
  altOpen: boolean
  onToggleAlt: () => void
}) {
  if (!open) {
    return (
      <button type="button" className={styles.monthToggle} onClick={onOpen}>
        <span>Show doomsday date for {monthName(mnemonic.month)}</span>
        <span className={styles.monthToggleIcon}>›</span>
      </button>
    )
  }
  return (
    <div className={styles.monthBlock}>
      <p className={styles.monthHead}>
        {monthName(mnemonic.month)} doomsday →{' '}
        <span className={styles.monthDate}>{ordinal(mnemonic.date)}</span>
      </p>
      <p className={styles.monthPrimary}>{mnemonic.primary}</p>
      {mnemonic.note && <p className={styles.monthNote}>{mnemonic.note}</p>}
      <button type="button" className={styles.altToggle} onClick={onToggleAlt}>
        <span>{altOpen ? 'Hide' : 'Other'} mnemonics</span>
        <span className={[styles.monthToggleIcon, altOpen ? styles.iconOpen : ''].filter(Boolean).join(' ')}>
          ›
        </span>
      </button>
      {altOpen && (
        <ul className={styles.altList}>
          {mnemonic.alternates.map((alt, i) => (
            <li key={i} className={styles.altLine}>
              {alt}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ── Summary ─────────────────────────────────────────────────────── */

function GuidedSummary({
  solution,
  onNext,
}: {
  solution: Solution
  onNext: () => void
}) {
  const { date, centuryAnchor, yearDoomsday, monthDoomsday, dayOfWeek, leap } = solution
  const century = Math.floor(date.year / 100)
  const offset = date.day - monthDoomsday

  return (
    <section className={styles.summary}>
      <Panel variant="inset" className={styles.verdict}>
        <p className={styles.verdictHead}>
          — {date.day} {monthName(date.month)} {date.year} —
        </p>
        <h2 className={styles.verdictDay}>
          {DAYS[dayOfWeek]}
          {leap ? <span className={styles.leap}>leap</span> : null}
        </h2>
      </Panel>

      <Panel variant="inset">
        <ol className={styles.breakdown}>
          <li>
            <span className={styles.breakdownLabel}>Century anchor ({century}00s)</span>
            <span className={styles.breakdownValue}>{DAYS[centuryAnchor].slice(0, 3).toUpperCase()}</span>
          </li>
          <li>
            <span className={styles.breakdownLabel}>Year doomsday ({date.year})</span>
            <span className={styles.breakdownValue}>{DAYS[yearDoomsday].slice(0, 3).toUpperCase()}</span>
          </li>
          <li>
            <span className={styles.breakdownLabel}>
              Month doomsday ({monthName(date.month)})
            </span>
            <span className={styles.breakdownValue}>{ordinal(monthDoomsday)}</span>
          </li>
          <li>
            <span className={styles.breakdownLabel}>
              Offset ({date.day} − {monthDoomsday})
            </span>
            <span className={styles.breakdownValue}>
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

function dayAbbrOf(d: DayIndex): string {
  return DAYS[d].slice(0, 3)
}
