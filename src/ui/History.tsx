import { useEffect, useState } from 'react'
import { playSound } from '@/audio/sounds'
import { useStats } from '@/hooks/useStats'
import { formatElapsed } from '@/ui/formatTime'
import { RANGES } from '@/ui/ranges'
import type { RangeId } from '@/ui/ranges'
import { configLabel } from '@/modes/speedRun/config'
import { DRILL_KIND_LABEL } from '@/modes/stepDrill/drillQuestions'
import type { SessionEntry } from '@/state/stats'
import styles from './History.module.css'

type Props = {
  open: boolean
  onClose: () => void
}

const RANGE_LABELS: Record<RangeId, string> = Object.fromEntries(
  RANGES.map((r) => [r.id, r.label]),
) as Record<RangeId, string>

function formatDate(ts: number): string {
  const d = new Date(ts)
  const now = new Date()
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  if (sameDay) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function entryLabel(e: SessionEntry): { mode: string; detail: string } {
  if (e.kind === 'stepByStep') {
    const tag = e.mistakes === 0 ? 'clean' : `${e.mistakes} slip${e.mistakes > 1 ? 's' : ''}`
    return { mode: 'Step', detail: `${formatElapsed(e.durationMs)} · ${tag}` }
  }
  if (e.kind === 'speedRun') {
    return {
      mode: 'Trial',
      detail: `${e.correct}/${e.total} · ${configLabel(e.config)}`,
    }
  }
  const pct = e.total === 0 ? '—' : `${Math.round((e.correct / e.total) * 100)}%`
  return {
    mode: 'Drill',
    detail: `${DRILL_KIND_LABEL[e.drillKind]} · ${pct}`,
  }
}

export function History({ open, onClose }: Props) {
  const { stats, clearAll } = useStats()
  const [clearArmed, setClearArmed] = useState(false)
  useEffect(() => {
    if (open) playSound('page')
  }, [open])
  const classes = [styles.overlay, open ? styles.open : ''].filter(Boolean).join(' ')

  const hasBests =
    Object.keys(stats.bests.stepByStep).length > 0 ||
    Object.keys(stats.bests.speedRunCount).length > 0 ||
    Object.keys(stats.bests.speedRunTime).length > 0 ||
    Object.keys(stats.bests.stepDrill).length > 0

  const handleClear = () => {
    if (!clearArmed) {
      setClearArmed(true)
      return
    }
    clearAll()
    setClearArmed(false)
  }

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
        aria-label="History"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header} onClick={onClose}>
          <h2 className={styles.title}>History</h2>
          <span className={styles.dismiss}>tap to close</span>
        </header>

        <div className={styles.body}>
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Bests</h3>
            {!hasBests && <p className={styles.empty}>No sessions yet.</p>}
            <BestsContent stats={stats} />
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Recent</h3>
            {stats.history.length === 0 ? (
              <p className={styles.empty}>No sessions yet.</p>
            ) : (
              <ol className={styles.log}>
                {stats.history.map((entry, i) => {
                  const { mode, detail } = entryLabel(entry)
                  return (
                    <li key={i} className={styles.logRow}>
                      <span className={styles.logMode}>{mode}</span>
                      <span className={styles.logMid}>
                        {detail}
                        <br />
                        <span className={styles.logMidSub}>
                          {RANGE_LABELS[entry.rangeId]}
                        </span>
                      </span>
                      <span className={styles.logTime}>
                        {formatDate(entry.endedAt)}
                      </span>
                    </li>
                  )
                })}
              </ol>
            )}
          </section>
        </div>

        {stats.history.length > 0 && (
          <div className={styles.footer}>
            <button
              className={[styles.clear, clearArmed ? styles.clearArmed : '']
                .filter(Boolean)
                .join(' ')}
              onClick={handleClear}
            >
              {clearArmed ? 'Confirm clear' : 'Clear all'}
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}

function BestsContent({ stats }: { stats: ReturnType<typeof useStats>['stats'] }) {
  const nodes: React.ReactNode[] = []

  for (const range of RANGES) {
    const sbs = stats.bests.stepByStep[range.id]
    if (sbs) {
      nodes.push(
        <div key={`sbs-${range.id}`} className={styles.bestGroup}>
          <div className={styles.bestHead}>
            Three Steps <span className={styles.bestRange}>{range.label}</span>
          </div>
          <div className={styles.bestRow}>
            <span className={styles.bestLabel}>Best clean</span>
            <span className={styles.bestValue}>
              {sbs.bestCleanMs !== null ? formatElapsed(sbs.bestCleanMs) : '—'}
            </span>
          </div>
          <div className={styles.bestRow}>
            <span className={styles.bestLabel}>Solves</span>
            <span className={styles.bestValue}>
              {sbs.cleanSolves}/{sbs.totalSolves}
            </span>
          </div>
        </div>,
      )
    }
  }

  for (const [key, val] of Object.entries(stats.bests.speedRunCount)) {
    const [count, rangeId] = key.split('|')
    const label = RANGE_LABELS[rangeId as RangeId] ?? rangeId
    nodes.push(
      <div key={`src-${key}`} className={styles.bestGroup}>
        <div className={styles.bestHead}>
          Sprint · {count} <span className={styles.bestRange}>{label}</span>
        </div>
        <div className={styles.bestRow}>
          <span className={styles.bestLabel}>Best flawless</span>
          <span className={styles.bestValue}>
            {val.bestAllCorrectMs !== null ? formatElapsed(val.bestAllCorrectMs) : '—'}
          </span>
        </div>
        <div className={styles.bestRow}>
          <span className={styles.bestLabel}>Best correct</span>
          <span className={styles.bestValue}>{val.bestCorrect}</span>
        </div>
      </div>,
    )
  }

  for (const [key, val] of Object.entries(stats.bests.speedRunTime)) {
    const [seconds, rangeId] = key.split('|')
    const label = RANGE_LABELS[rangeId as RangeId] ?? rangeId
    const mins = Math.round(Number(seconds) / 60)
    nodes.push(
      <div key={`srt-${key}`} className={styles.bestGroup}>
        <div className={styles.bestHead}>
          Marathon · {mins}m <span className={styles.bestRange}>{label}</span>
        </div>
        <div className={styles.bestRow}>
          <span className={styles.bestLabel}>Best solves</span>
          <span className={styles.bestValue}>{val.bestSolves}</span>
        </div>
        <div className={styles.bestRow}>
          <span className={styles.bestLabel}>Best correct</span>
          <span className={styles.bestValue}>{val.bestCorrect}</span>
        </div>
      </div>,
    )
  }

  for (const [key, val] of Object.entries(stats.bests.stepDrill)) {
    const [drillKind, rangeId] = key.split('|')
    const label = RANGE_LABELS[rangeId as RangeId] ?? rangeId
    const kindLabel =
      DRILL_KIND_LABEL[drillKind as keyof typeof DRILL_KIND_LABEL] ?? drillKind
    const pct =
      val.totalSolves === 0
        ? '—'
        : `${Math.round((val.totalCorrect / val.totalSolves) * 100)}%`
    nodes.push(
      <div key={`sd-${key}`} className={styles.bestGroup}>
        <div className={styles.bestHead}>
          Drill · {kindLabel} <span className={styles.bestRange}>{label}</span>
        </div>
        <div className={styles.bestRow}>
          <span className={styles.bestLabel}>Best streak</span>
          <span className={styles.bestValue}>{val.bestStreak}</span>
        </div>
        <div className={styles.bestRow}>
          <span className={styles.bestLabel}>Accuracy</span>
          <span className={styles.bestValue}>{pct}</span>
        </div>
        <div className={styles.bestRow}>
          <span className={styles.bestLabel}>Total solves</span>
          <span className={styles.bestValue}>{val.totalSolves}</span>
        </div>
      </div>,
    )
  }

  return <>{nodes}</>
}
