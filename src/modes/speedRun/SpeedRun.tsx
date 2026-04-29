import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DayIndex } from '@/engine/dayOfWeek'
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
import { formatElapsed } from '@/ui/formatTime'
import type { RangeId } from '@/ui/ranges'
import { useStats } from '@/hooks/useStats'
import type { FinishableConfig } from './config'
import { Summary } from './Summary'
import styles from './SpeedRun.module.css'

const CORRECT_REVEAL_MS = 700
const WRONG_REVEAL_MS = 1400

const DAY_GRID: { value: DayIndex; label: string }[] = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
]

export type RoundResult = {
  solution: Solution
  picked: DayIndex
  correct: boolean
  elapsedMs: number
}

type Phase = 'answering' | 'revealing' | 'done'

type Props = {
  onExit: () => void
  range?: YearRange
  rangeId: RangeId
  config: FinishableConfig
}

export function SpeedRun({ onExit, range, rangeId, config }: Props) {
  const { recordSession } = useStats()
  const recordedRef = useRef(false)
  const [solution, setSolution] = useState(() => solve(randomDate(range)))
  const [roundIndex, setRoundIndex] = useState(0)
  const [results, setResults] = useState<RoundResult[]>([])
  const [phase, setPhase] = useState<Phase>('answering')
  const [picked, setPicked] = useState<DayIndex | null>(null)
  const [sessionStart, setSessionStart] = useState(() => Date.now())
  const [roundStart, setRoundStart] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())
  const [roundElapsed, setRoundElapsed] = useState<number | null>(null)
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false)

  const totalActiveMs = useMemo(
    () => results.reduce((sum, r) => sum + r.elapsedMs, 0),
    [results],
  )

  const liveRoundMs = roundElapsed ?? now - roundStart
  const liveTotalMs = totalActiveMs + (roundElapsed !== null ? 0 : liveRoundMs)

  const timeLimitMs = config.kind === 'time' ? config.seconds * 1000 : null
  const sessionElapsedMs = now - sessionStart
  const timeRemainingMs =
    timeLimitMs === null ? null : Math.max(0, timeLimitMs - sessionElapsedMs)

  useEffect(() => {
    if (phase === 'done') return
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (timeLimitMs !== null && t - sessionStart >= timeLimitMs) {
        setPhase('done')
      }
    }, 100)
    return () => clearInterval(id)
  }, [phase, sessionStart, timeLimitMs])

  useEffect(() => {
    if (phase !== 'revealing' || picked === null) return
    const wasCorrect = picked === solution.dayOfWeek
    const delay = wasCorrect ? CORRECT_REVEAL_MS : WRONG_REVEAL_MS
    const isLast =
      config.kind === 'count' && roundIndex + 1 >= config.count
    const t = setTimeout(() => {
      if (isLast) {
        setPhase('done')
      } else {
        const t2 = Date.now()
        setSolution(solve(randomDate(range)))
        setRoundIndex((i) => i + 1)
        setPicked(null)
        setRoundElapsed(null)
        setRoundStart(t2)
        setNow(t2)
        setPhase('answering')
      }
    }, delay)
    return () => clearTimeout(t)
  }, [phase, picked, solution, roundIndex, range, config])

  const handlePick = useCallback(
    (value: DayIndex) => {
      if (phase !== 'answering') return
      const elapsed = Date.now() - roundStart
      const correct = value === solution.dayOfWeek
      playSound(correct ? 'correct' : 'wrong')
      setPicked(value)
      setRoundElapsed(elapsed)
      setResults((prev) => [
        ...prev,
        { solution, picked: value, correct, elapsedMs: elapsed },
      ])
      setPhase('revealing')
    },
    [phase, roundStart, solution],
  )

  const startNewSession = useCallback(() => {
    const t = Date.now()
    setSolution(solve(randomDate(range)))
    setRoundIndex(0)
    setResults([])
    setPhase('answering')
    setPicked(null)
    setSessionStart(t)
    setRoundStart(t)
    setNow(t)
    setRoundElapsed(null)
    recordedRef.current = false
  }, [range])

  useEffect(() => {
    if (phase !== 'done' || recordedRef.current) return
    recordedRef.current = true
    const correct = results.filter((r) => r.correct).length
    const durationMs =
      config.kind === 'time'
        ? config.seconds * 1000
        : results.reduce((sum, r) => sum + r.elapsedMs, 0)
    recordSession({
      kind: 'speedRun',
      rangeId,
      config,
      correct,
      total: results.length,
      durationMs,
      endedAt: Date.now(),
    })
  }, [phase, results, config, rangeId, recordSession])

  if (phase === 'done') {
    return (
      <>
        <Panel className={styles.root}>
          <TopBar
            label="Speed Trials"
            onBack={onExit}
            onCheatsheet={() => setCheatsheetOpen(true)}
          />
          <Summary
            results={results}
            config={config}
            onNext={startNewSession}
          />
        </Panel>
        <Cheatsheet open={cheatsheetOpen} onClose={() => setCheatsheetOpen(false)} />
      </>
    )
  }

  const correctDay = solution.dayOfWeek
  const timePct =
    timeLimitMs === null
      ? 0
      : Math.min(100, (sessionElapsedMs / timeLimitMs) * 100)

  return (
    <>
      <Panel className={styles.root}>
        <TopBar
          label="Speed Trials"
          onBack={onExit}
          onCheatsheet={() => setCheatsheetOpen(true)}
        />

        <div className={styles.game}>
          <div className={styles.timerRow}>
            <span className={styles.timer} aria-label="Solve time">
              {formatElapsed(liveRoundMs)}
            </span>
            <span className={styles.stepCount}>
              {config.kind === 'count'
                ? `${roundIndex + 1} / ${config.count}`
                : `${results.length} ${results.length === 1 ? 'solve' : 'solves'}`}
            </span>
            <span
              className={styles.timerTotal}
              aria-label={config.kind === 'count' ? 'Total time' : 'Time remaining'}
            >
              {config.kind === 'count'
                ? `Σ ${formatElapsed(liveTotalMs)}`
                : `⏱ ${formatElapsed(timeRemainingMs ?? 0)}`}
            </span>
          </div>

          {config.kind === 'count' ? (
            <div
              className={styles.progress}
              aria-label={`Round ${roundIndex + 1} of ${config.count}`}
            >
              {Array.from({ length: config.count }).map((_, i) => {
                const result = results[i]
                const cls = [
                  styles.pip,
                  result
                    ? result.correct
                      ? styles.pipCorrect
                      : styles.pipWrong
                    : '',
                  i === roundIndex && phase === 'answering' ? styles.pipActive : '',
                ]
                  .filter(Boolean)
                  .join(' ')
                return <span key={i} className={cls} />
              })}
            </div>
          ) : (
            <div className={styles.timeBar} aria-hidden="true">
              <div
                className={styles.timeFill}
                style={{ width: `${timePct}%` }}
              />
            </div>
          )}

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
