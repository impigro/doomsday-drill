import { useCallback, useEffect, useMemo, useState } from 'react'
import type { DayIndex } from '@/engine/dayOfWeek'
import { DAYS } from '@/engine/dayOfWeek'
import { solve } from '@/engine/solve'
import type { Solution } from '@/engine/solve'
import { randomDate } from '@/engine/randomDate'
import type { YearRange } from '@/engine/randomDate'
import { Cheatsheet } from '@/ui/Cheatsheet'
import { DateDisplay } from '@/ui/DateDisplay'
import { Key } from '@/ui/Key'
import { Panel } from '@/ui/Panel'
import { TopBar } from '@/ui/TopBar'
import { buildGuidedSteps } from './guidedSteps'
import type { GuidedStep } from './guidedSteps'
import { monthName, ordinal } from '@/modes/stepByStep/formatDate'
import styles from './Guided.module.css'

const GUIDED_RANGE: YearRange = { min: 1500, max: 2100 }
const ADVANCE_DELAY = 500
const ROMAN = ['I', 'II', 'III', 'IV']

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
type Phase = 'answering' | 'correct' | 'done'

export function Guided({ onExit }: Props) {
  const [solution, setSolution] = useState(() => solve(randomDate(GUIDED_RANGE)))
  const steps = useMemo(() => buildGuidedSteps(solution), [solution])

  const [stepIndex, setStepIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('answering')
  const [wrong, setWrong] = useState<Set<number | DayIndex>>(() => new Set())
  const [showArithmetic, setShowArithmetic] = useState<Record<string, boolean>>({})
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false)

  const step = steps[stepIndex]

  // Default arithmetic to visible for current step
  const arithmeticVisible = showArithmetic[step.id] ?? true

  const resetForStep = useCallback(() => {
    setWrong(new Set())
    setPhase('answering')
  }, [])

  const nextRound = useCallback(() => {
    setStepIndex(0)
    resetForStep()
    setShowArithmetic({})
    setSolution(solve(randomDate(GUIDED_RANGE)))
  }, [resetForStep])

  // Auto-advance after correct answer
  useEffect(() => {
    if (phase !== 'correct') return
    const t = setTimeout(() => {
      if (stepIndex + 1 >= steps.length) {
        setPhase('done')
      } else {
        setStepIndex((i) => i + 1)
        resetForStep()
      }
    }, ADVANCE_DELAY)
    return () => clearTimeout(t)
  }, [phase, stepIndex, steps.length, resetForStep])

  const toggleArithmetic = () => {
    setShowArithmetic((prev) => ({ ...prev, [step.id]: !arithmeticVisible }))
  }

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
              {steps.map((s, i) => (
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
              Step {stepIndex + 1} / {steps.length}
            </span>
          </div>

          <DateDisplay
            year={solution.date.year}
            month={solution.date.month}
            day={solution.date.day}
          />

          <div className={styles.question}>
            <p className={styles.stepLabel}>
              — {ROMAN[stepIndex]} — {step.title} —
            </p>
            <h2 className={styles.prompt}>{step.prompt}</h2>
          </div>

          <div className={styles.arithmeticCard}>
            <button className={styles.arithmeticToggle} onClick={toggleArithmetic}>
              <span>Show working</span>
              <span
                className={[
                  styles.toggleIcon,
                  arithmeticVisible ? styles.toggleIconOpen : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                ›
              </span>
            </button>
            {arithmeticVisible && (
              <ul className={styles.arithmeticLines}>
                {step.arithmetic.map((line, i) => (
                  <li key={i} className={styles.arithmeticLine}>
                    {line}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {step.kind === 'day' ? (
            <DayPicker
              step={step}
              wrong={wrong as Set<DayIndex>}
              phase={phase}
              onPick={(value) => handleDayPick(value, step, wrong, phase, setWrong, setPhase)}
            />
          ) : (
            <NumberPicker
              step={step}
              wrong={wrong as Set<number>}
              phase={phase}
              onPick={(value) =>
                handleNumberPick(value, step, wrong, phase, setWrong, setPhase)
              }
            />
          )}

          <p className={styles.hint}>
            {wrong.size > 0 && phase === 'answering' ? 'Check the arithmetic above' : '\u00A0'}
          </p>
        </div>
      </Panel>
      <Cheatsheet open={cheatsheetOpen} onClose={() => setCheatsheetOpen(false)} />
    </>
  )
}

/* ── Day-of-week picker ────────────────────────────────────────────── */

function DayPicker({
  step,
  wrong,
  phase,
  onPick,
}: {
  step: GuidedStep & { kind: 'day' }
  wrong: Set<DayIndex>
  phase: Phase
  onPick: (v: DayIndex) => void
}) {
  return (
    <div className={styles.dayGrid}>
      {DAY_GRID.map(({ value, label }) => {
        const isValid = step.valid.has(value)
        const isWrong = wrong.has(value)
        const isCorrect = phase === 'correct' && value === step.answer
        const tone = isCorrect ? 'correct' : isWrong ? 'wrong' : !isValid ? 'dim' : 'default'
        return (
          <Key
            key={value}
            className={styles.option}
            tone={tone}
            onClick={() => onPick(value)}
            disabled={!isValid || isWrong || phase === 'correct'}
          >
            {label}
          </Key>
        )
      })}
    </div>
  )
}

/* ── Number picker (month doomsday) ────────────────────────────────── */

function NumberPicker({
  step,
  wrong,
  phase,
  onPick,
}: {
  step: GuidedStep & { kind: 'number' }
  wrong: Set<number>
  phase: Phase
  onPick: (v: number) => void
}) {
  return (
    <div className={styles.numberGrid}>
      {step.options.map((n) => {
        const isWrong = wrong.has(n)
        const isCorrect = phase === 'correct' && n === step.answer
        const tone = isCorrect ? 'correct' : isWrong ? 'wrong' : 'default'
        return (
          <Key
            key={n}
            className={styles.option}
            tone={tone}
            onClick={() => onPick(n)}
            disabled={isWrong || phase === 'correct'}
          >
            {ordinal(n)}
          </Key>
        )
      })}
    </div>
  )
}

/* ── Handlers ──────────────────────────────────────────────────────── */

function handleDayPick(
  value: DayIndex,
  step: GuidedStep & { kind: 'day' },
  wrong: Set<number | DayIndex>,
  phase: Phase,
  setWrong: React.Dispatch<React.SetStateAction<Set<number | DayIndex>>>,
  setPhase: React.Dispatch<React.SetStateAction<Phase>>,
) {
  if (phase !== 'answering') return
  if (!step.valid.has(value)) return
  if (wrong.has(value)) return
  if (value === step.answer) {
    setPhase('correct')
  } else {
    setWrong((prev) => new Set(prev).add(value))
  }
}

function handleNumberPick(
  value: number,
  step: GuidedStep & { kind: 'number' },
  wrong: Set<number | DayIndex>,
  phase: Phase,
  setWrong: React.Dispatch<React.SetStateAction<Set<number | DayIndex>>>,
  setPhase: React.Dispatch<React.SetStateAction<Phase>>,
) {
  if (phase !== 'answering') return
  if (wrong.has(value)) return
  if (value === step.answer) {
    setPhase('correct')
  } else {
    setWrong((prev) => new Set(prev).add(value))
  }
}

/* ── Summary ───────────────────────────────────────────────────────── */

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
