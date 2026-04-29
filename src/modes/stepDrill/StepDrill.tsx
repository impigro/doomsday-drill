import { useCallback, useEffect, useState } from 'react'
import type { DayIndex } from '@/engine/dayOfWeek'
import type { YearRange } from '@/engine/randomDate'
import { playSound } from '@/audio/sounds'
import { Cheatsheet } from '@/ui/Cheatsheet'
import { Key } from '@/ui/Key'
import { Panel } from '@/ui/Panel'
import { TopBar } from '@/ui/TopBar'
import type { RangeId } from '@/ui/ranges'
import { useStats } from '@/hooks/useStats'
import { nextQuestion, DRILL_KIND_LABEL } from './drillQuestions'
import type { DrillKind, DrillQuestion } from './drillQuestions'
import styles from './StepDrill.module.css'

const CORRECT_REVEAL_MS = 350
const WRONG_REVEAL_MS = 900

const DAY_GRID: { value: DayIndex; label: string }[] = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
]

type Phase = 'answering' | 'revealing'

type Props = {
  kind: DrillKind
  onExit: () => void
  range?: YearRange
  rangeId: RangeId
}

export function StepDrill({ kind, onExit, range, rangeId }: Props) {
  const { recordSession } = useStats()
  const [sessionStart] = useState(() => Date.now())
  const [question, setQuestion] = useState<DrillQuestion>(() =>
    nextQuestion(kind, range),
  )
  const [phase, setPhase] = useState<Phase>('answering')
  const [picked, setPicked] = useState<DayIndex | null>(null)
  const [totalSolves, setTotalSolves] = useState(0)
  const [correctSolves, setCorrectSolves] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false)

  useEffect(() => {
    if (phase !== 'revealing' || picked === null) return
    const wasCorrect = picked === question.answer
    const delay = wasCorrect ? CORRECT_REVEAL_MS : WRONG_REVEAL_MS
    const t = setTimeout(() => {
      setQuestion((prev) => nextQuestion(kind, range, Math.random, prev))
      setPicked(null)
      setPhase('answering')
    }, delay)
    return () => clearTimeout(t)
  }, [phase, picked, question, kind, range])

  const handlePick = useCallback(
    (value: DayIndex) => {
      if (phase !== 'answering') return
      if (!question.valid.has(value)) return
      const correct = value === question.answer
      playSound(correct ? 'correct' : 'wrong')
      setPicked(value)
      setTotalSolves((n) => n + 1)
      if (correct) {
        setCorrectSolves((n) => n + 1)
        setStreak((s) => {
          const next = s + 1
          setBestStreak((b) => (next > b ? next : b))
          return next
        })
      } else {
        setStreak(0)
      }
      setPhase('revealing')
    },
    [phase, question],
  )

  const handleExit = useCallback(() => {
    if (totalSolves > 0) {
      const endedAt = Date.now()
      recordSession({
        kind: 'stepDrill',
        rangeId,
        drillKind: kind,
        correct: correctSolves,
        total: totalSolves,
        bestStreak,
        durationMs: endedAt - sessionStart,
        endedAt,
      })
    }
    onExit()
  }, [
    totalSolves,
    correctSolves,
    bestStreak,
    kind,
    rangeId,
    sessionStart,
    onExit,
    recordSession,
  ])

  const accuracyLabel =
    totalSolves === 0 ? '—' : `${correctSolves}/${totalSolves}`
  const streakLabel =
    totalSolves === 0 ? '—' : `${streak} · ${bestStreak}`

  const correctValue = question.answer

  return (
    <>
      <Panel className={styles.root}>
        <TopBar
          label={DRILL_KIND_LABEL[kind]}
          onBack={handleExit}
          onCheatsheet={() => setCheatsheetOpen(true)}
        />
        <div className={styles.game}>
          <Panel variant="inset" className={styles.statsPanel}>
            <div className={styles.statCell}>
              <span className={styles.statValue}>{totalSolves}</span>
              <span className={styles.statLabel}>solves</span>
            </div>
            <div className={styles.statCell}>
              <span className={styles.statValue}>{accuracyLabel}</span>
              <span className={styles.statLabel}>accuracy</span>
            </div>
            <div className={styles.statCell}>
              <span className={styles.statValue}>{streakLabel}</span>
              <span className={styles.statLabel}>streak · best</span>
            </div>
          </Panel>

          <div className={styles.prompt}>
            <p className={styles.promptLabel}>— {DRILL_KIND_LABEL[kind]} —</p>
            <h2 className={styles.promptText}>{question.prompt}</h2>
          </div>

          <div className={styles.grid}>
            {DAY_GRID.map(({ value, label }) => {
              const isValid = question.valid.has(value)
              const isPicked = picked === value
              const isAnswer = value === correctValue
              let tone: 'default' | 'correct' | 'wrong' | 'dim' = 'default'
              if (phase === 'revealing') {
                if (isAnswer) tone = 'correct'
                else if (isPicked) tone = 'wrong'
                else tone = 'dim'
              } else if (!isValid) {
                tone = 'dim'
              }
              return (
                <Key
                  key={value}
                  className={styles.option}
                  tone={tone}
                  silent
                  onClick={() => handlePick(value)}
                  disabled={!isValid || phase !== 'answering'}
                  aria-pressed={isPicked}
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
