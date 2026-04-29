import { useCallback, useEffect, useMemo, useState } from 'react'
import type { DayIndex } from '@/engine/dayOfWeek'
import { solve } from '@/engine/solve'
import { randomDate } from '@/engine/randomDate'
import type { YearRange } from '@/engine/randomDate'
import { playSound } from '@/audio/sounds'
import { Cheatsheet } from '@/ui/Cheatsheet'
import { DateDisplay } from '@/ui/DateDisplay'
import { Key } from '@/ui/Key'
import { Panel } from '@/ui/Panel'
import { TopBar } from '@/ui/TopBar'
import { formatElapsed } from '@/ui/formatTime'
import type { RangeId } from '@/ui/ranges'
import { useStats } from '@/hooks/useStats'
import { buildQuestions } from './questions'
import { Summary } from './Summary'
import styles from './StepByStep.module.css'

const ADVANCE_DELAY = 450

const ROMAN = ['I', 'II', 'III', 'IV', 'V']

const DAY_GRID: { value: DayIndex; label: string }[] = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
]

type Props = {
  onExit: () => void
  range?: YearRange
  rangeId: RangeId
}

type Phase = 'answering' | 'correct' | 'done'

export function StepByStep({ onExit, range, rangeId }: Props) {
  const { recordSession } = useStats()
  const [solution, setSolution] = useState(() => solve(randomDate(range)))
  const questions = useMemo(() => buildQuestions(solution), [solution])

  const [stepIndex, setStepIndex] = useState(0)
  const [lastCorrect, setLastCorrect] = useState<DayIndex | null>(null)
  const [wrong, setWrong] = useState<Set<DayIndex>>(() => new Set())
  const [mistakes, setMistakes] = useState(0)
  const [phase, setPhase] = useState<Phase>('answering')
  const [roundStart, setRoundStart] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())
  const [finalMs, setFinalMs] = useState<number | null>(null)
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false)

  const resetForStep = useCallback(() => {
    setWrong(new Set())
    setPhase('answering')
  }, [])

  const nextRound = useCallback(() => {
    setStepIndex(0)
    setLastCorrect(null)
    setMistakes(0)
    setFinalMs(null)
    resetForStep()
    setSolution(solve(randomDate(range)))
    const t = Date.now()
    setRoundStart(t)
    setNow(t)
  }, [resetForStep, range])

  useEffect(() => {
    if (phase === 'done') return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase !== 'correct') return
    const t = setTimeout(() => {
      if (stepIndex + 1 >= questions.length) {
        const endedAt = Date.now()
        const durationMs = endedAt - roundStart
        setFinalMs(durationMs)
        setPhase('done')
        recordSession({
          kind: 'stepByStep',
          rangeId,
          durationMs,
          mistakes,
          endedAt,
        })
      } else {
        setStepIndex((i) => i + 1)
        resetForStep()
      }
    }, ADVANCE_DELAY)
    return () => clearTimeout(t)
  }, [
    phase,
    stepIndex,
    questions.length,
    resetForStep,
    roundStart,
    mistakes,
    rangeId,
    recordSession,
  ])

  if (phase === 'done') {
    return (
      <>
        <Panel className={styles.root}>
          <TopBar
            label="Solved"
            onBack={onExit}
            onCheatsheet={() => setCheatsheetOpen(true)}
          />
          <Summary
            solution={solution}
            elapsedMs={finalMs ?? now - roundStart}
            mistakes={mistakes}
            onNext={nextRound}
          />
        </Panel>
        <Cheatsheet open={cheatsheetOpen} onClose={() => setCheatsheetOpen(false)} />
      </>
    )
  }

  const question = questions[stepIndex]

  const handlePick = (value: DayIndex) => {
    if (phase !== 'answering') return
    if (!question.valid.has(value)) return
    if (wrong.has(value)) return
    if (value === question.answer) {
      playSound('correct')
      setLastCorrect(value)
      setPhase('correct')
    } else {
      playSound('wrong')
      setWrong((prev) => {
        const next = new Set(prev)
        next.add(value)
        return next
      })
      setMistakes((m) => m + 1)
    }
  }

  return (
    <>
      <Panel className={styles.root}>
        <TopBar
          label="Three Steps"
          onBack={onExit}
          onCheatsheet={() => setCheatsheetOpen(true)}
        />

        <div className={styles.game}>
          <div className={styles.timerRow}>
            <span className={styles.timer} aria-label="Elapsed time">
              {formatElapsed(now - roundStart)}
            </span>
            <span className={styles.stepCount}>
              Step {stepIndex + 1} / {questions.length}
            </span>
          </div>
          <div
            className={styles.progress}
            aria-label={`Step ${stepIndex + 1} of ${questions.length}`}
          >
            {questions.map((q, i) => (
              <span
                key={q.id}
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

          <DateDisplay
            year={solution.date.year}
            month={solution.date.month}
            day={solution.date.day}
          />

          <div className={styles.question}>
            <p className={styles.stepLabel}>
              — {ROMAN[stepIndex]} — {question.title} —
            </p>
            <h2 className={styles.prompt}>{question.prompt}</h2>
          </div>

          <div className={styles.grid}>
            {DAY_GRID.map(({ value, label }) => {
              const isValid = question.valid.has(value)
              const isWrong = wrong.has(value)
              const isSelected = lastCorrect === value && !isWrong
              const tone = isSelected
                ? 'correct'
                : isWrong
                  ? 'wrong'
                  : !isValid
                    ? 'dim'
                    : 'default'
              return (
                <Key
                  key={value}
                  className={styles.option}
                  tone={tone}
                  silent
                  onClick={() => handlePick(value)}
                  disabled={!isValid || isWrong || phase === 'correct'}
                  aria-pressed={isSelected}
                >
                  {label}
                </Key>
              )
            })}
          </div>
        </div>
      </Panel>
      <Cheatsheet open={cheatsheetOpen} onClose={() => setCheatsheetOpen(false)} />
    </>
  )
}
