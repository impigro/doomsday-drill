import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
import {
  CHALLENGE_START_SEC,
  CHALLENGE_GAIN_SEC,
  CHALLENGE_PENALTY_SEC,
  CHALLENGE_DECAY,
} from './config'
import { ChallengeSummary } from './ChallengeSummary'
import type { ChallengeRoundResult } from './ChallengeSummary'
import styles from './SpeedRun.module.css'

const CORRECT_REVEAL_MS = 300
const WRONG_REVEAL_MS = 600

const DAY_GRID: { value: DayIndex; label: string }[] = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
]

type Phase = 'answering' | 'revealing' | 'done'

type Props = {
  onExit: () => void
  range?: YearRange
  rangeId: RangeId
}

export function Challenge({ onExit, range, rangeId }: Props) {
  const { recordSession } = useStats()
  const recordedRef = useRef(false)
  const [solution, setSolution] = useState(() => solve(randomDate(range)))
  const [results, setResults] = useState<ChallengeRoundResult[]>([])
  const [phase, setPhase] = useState<Phase>('answering')
  const [picked, setPicked] = useState<DayIndex | null>(null)
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false)

  const [remainingMs, setRemainingMs] = useState(CHALLENGE_START_SEC * 1000)
  const lastTickRef = useRef(Date.now())
  const turnRef = useRef(0)

  const currentGain = useMemo(
    () => CHALLENGE_GAIN_SEC * Math.pow(CHALLENGE_DECAY, turnRef.current),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [results.length],
  )
  const currentPenalty = useMemo(
    () => CHALLENGE_PENALTY_SEC * Math.pow(CHALLENGE_DECAY, turnRef.current),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [results.length],
  )

  useEffect(() => {
    if (phase === 'done') return
    const id = setInterval(() => {
      const now = Date.now()
      const dt = now - lastTickRef.current
      lastTickRef.current = now
      setRemainingMs((prev) => {
        const next = prev - dt
        if (next <= 0) {
          setPhase('done')
          return 0
        }
        return next
      })
    }, 100)
    return () => clearInterval(id)
  }, [phase])

  const handlePick = useCallback(
    (value: DayIndex) => {
      if (phase !== 'answering') return
      const correct = value === solution.dayOfWeek
      playSound(correct ? 'correct' : 'wrong')
      const turn = turnRef.current
      const gain = CHALLENGE_GAIN_SEC * Math.pow(CHALLENGE_DECAY, turn)
      const penalty = CHALLENGE_PENALTY_SEC * Math.pow(CHALLENGE_DECAY, turn)
      const deltaMs = correct ? gain * 1000 : -penalty * 1000

      setPicked(value)
      setResults((prev) => [
        ...prev,
        { solution, picked: value, correct, deltaSec: deltaMs / 1000 },
      ])
      setRemainingMs((prev) => {
        const next = prev + deltaMs
        if (next <= 0) {
          setPhase('done')
          return 0
        }
        return next
      })
      turnRef.current = turn + 1
      setPhase('revealing')
    },
    [phase, solution],
  )

  useEffect(() => {
    if (phase !== 'revealing' || picked === null) return
    const wasCorrect = picked === solution.dayOfWeek
    const delay = wasCorrect ? CORRECT_REVEAL_MS : WRONG_REVEAL_MS
    const t = setTimeout(() => {
      setSolution(solve(randomDate(range)))
      setPicked(null)
      setPhase((prev) => (prev === 'done' ? 'done' : 'answering'))
    }, delay)
    return () => clearTimeout(t)
  }, [phase, picked, solution, range])

  useEffect(() => {
    if (phase !== 'done' || recordedRef.current) return
    recordedRef.current = true
    const correct = results.filter((r) => r.correct).length
    recordSession({
      kind: 'speedRun',
      rangeId,
      config: { kind: 'challenge' },
      correct,
      total: results.length,
      durationMs: CHALLENGE_START_SEC * 1000,
      endedAt: Date.now(),
    })
  }, [phase, results, rangeId, recordSession])

  const startNewSession = useCallback(() => {
    setSolution(solve(randomDate(range)))
    setResults([])
    setPhase('answering')
    setPicked(null)
    setRemainingMs(CHALLENGE_START_SEC * 1000)
    lastTickRef.current = Date.now()
    turnRef.current = 0
    recordedRef.current = false
  }, [range])

  if (phase === 'done') {
    return (
      <>
        <Panel className={styles.root}>
          <TopBar
            label="Challenge"
            onBack={onExit}
            onCheatsheet={() => setCheatsheetOpen(true)}
          />
          <ChallengeSummary results={results} onNext={startNewSession} />
        </Panel>
        <Cheatsheet open={cheatsheetOpen} onClose={() => setCheatsheetOpen(false)} />
      </>
    )
  }

  const pct = Math.min(100, Math.max(0, (1 - remainingMs / (CHALLENGE_START_SEC * 1000)) * 100))
  const correctDay = solution.dayOfWeek

  return (
    <>
      <Panel className={styles.root}>
        <TopBar
          label="Challenge"
          onBack={onExit}
          onCheatsheet={() => setCheatsheetOpen(true)}
        />

        <div className={styles.game}>
          <div className={styles.timerRow}>
            <span className={styles.timer} aria-label="Time remaining">
              {formatElapsed(remainingMs)}
            </span>
            <span className={styles.stepCount}>
              {results.length} {results.length === 1 ? 'solve' : 'solves'}
            </span>
            <span className={styles.timerTotal}>
              +{currentGain.toFixed(0)}s / −{currentPenalty.toFixed(0)}s
            </span>
          </div>

          <div className={styles.timeBar} aria-hidden="true">
            <div className={styles.timeFill} style={{ width: `${100 - pct}%` }} />
          </div>

          <DateDisplay
            year={solution.date.year}
            month={solution.date.month}
            day={solution.date.day}
          />

          <div className={styles.question}>
            <p className={styles.stepLabel}>— What day of the week? —</p>
          </div>

          <div className={styles.grid}>
            {DAY_GRID.map(({ value, label }) => {
              const isPicked = picked === value
              const isAnswer = value === correctDay
              let tone: 'default' | 'correct' | 'wrong' | 'dim' = 'default'
              if (phase === 'revealing') {
                if (isAnswer) tone = 'correct'
                else if (isPicked) tone = 'wrong'
                else tone = 'dim'
              }
              return (
                <Key
                  key={value}
                  className={styles.option}
                  tone={tone}
                  silent
                  onClick={() => handlePick(value)}
                  disabled={phase !== 'answering'}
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
