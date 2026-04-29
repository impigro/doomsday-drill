import { useState } from 'react'
import { useStats } from '@/hooks/useStats'
import { Heptanum } from '@/ui/Heptanum'
import { Key } from '@/ui/Key'
import { Panel } from '@/ui/Panel'
import { RangeSelector } from '@/ui/RangeSelector'
import type { RangeId } from '@/ui/ranges'
import { TopBar } from '@/ui/TopBar'
import { formatElapsed } from '@/ui/formatTime'
import {
  CHALLENGE,
  COUNT_MAX,
  COUNT_MIN,
  MARATHON,
  SPRINT,
  TIME_MAX_SEC,
  TIME_MIN_SEC,
} from './config'
import type { SpeedRunConfig } from './config'
import { speedRunCountKey, speedRunTimeKey } from '@/state/stats'
import styles from './SpeedRunSelect.module.css'

type Props = {
  rangeId: RangeId
  onRangeChange: (id: RangeId) => void
  onStart: (config: SpeedRunConfig) => void
  onExit: () => void
}

type Variant = 'menu' | 'custom'
type CustomKind = 'count' | 'time'

export function SpeedRunSelect({
  rangeId,
  onRangeChange,
  onStart,
  onExit,
}: Props) {
  const { stats } = useStats()
  const [variant, setVariant] = useState<Variant>('menu')
  const [customKind, setCustomKind] = useState<CustomKind>('count')
  const [customCount, setCustomCount] = useState(20)
  const [customMinutes, setCustomMinutes] = useState(5)

  if (variant === 'custom') {
    const startCustom = () => {
      if (customKind === 'count') {
        onStart({ kind: 'count', count: customCount })
      } else {
        onStart({ kind: 'time', seconds: customMinutes * 60 })
      }
    }
    return (
      <Panel className={styles.root}>
        <TopBar label="Custom" onBack={() => setVariant('menu')} />
        <div className={styles.body}>
          <div className={styles.toggle} role="radiogroup" aria-label="Mode">
            <Key
              className={styles.toggleKey}
              tone={customKind === 'count' ? 'correct' : 'default'}
              onClick={() => setCustomKind('count')}
              role="radio"
              aria-checked={customKind === 'count'}
            >
              By count
            </Key>
            <Key
              className={styles.toggleKey}
              tone={customKind === 'time' ? 'correct' : 'default'}
              onClick={() => setCustomKind('time')}
              role="radio"
              aria-checked={customKind === 'time'}
            >
              By time
            </Key>
          </div>

          <Panel variant="inset" className={styles.valueWell}>
            {customKind === 'count' ? (
              <>
                <p className={styles.bigValue}>{customCount}</p>
                <p className={styles.bigUnit}>solves</p>
                <input
                  type="range"
                  className={styles.slider}
                  min={COUNT_MIN}
                  max={COUNT_MAX}
                  step={1}
                  value={customCount}
                  onChange={(e) => setCustomCount(Number(e.target.value))}
                  aria-label="Number of solves"
                />
                <div className={styles.sliderLabels}>
                  <span>{COUNT_MIN}</span>
                  <span>{COUNT_MAX}</span>
                </div>
              </>
            ) : (
              <>
                <p className={styles.bigValue}>{customMinutes}</p>
                <p className={styles.bigUnit}>
                  {customMinutes === 1 ? 'minute' : 'minutes'}
                </p>
                <input
                  type="range"
                  className={styles.slider}
                  min={TIME_MIN_SEC / 60}
                  max={TIME_MAX_SEC / 60}
                  step={1}
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(Number(e.target.value))}
                  aria-label="Minutes"
                />
                <div className={styles.sliderLabels}>
                  <span>{TIME_MIN_SEC / 60}</span>
                  <span>{TIME_MAX_SEC / 60}</span>
                </div>
              </>
            )}
          </Panel>

          <Key className={styles.startBtn} onClick={startCustom}>
            Start ›
          </Key>
        </div>
      </Panel>
    )
  }

  const sprintBest = stats.bests.speedRunCount[speedRunCountKey(SPRINT.count, rangeId)]
  const marathonBest = stats.bests.speedRunTime[speedRunTimeKey(MARATHON.seconds, rangeId)]

  const sprintHint = sprintBest?.bestAllCorrectMs != null
    ? `best: ${formatElapsed(sprintBest.bestAllCorrectMs)}`
    : sprintBest?.bestCorrect
      ? `best: ${sprintBest.bestCorrect}/${SPRINT.count}`
      : null

  const marathonHint = marathonBest
    ? `best: ${marathonBest.bestSolves} solves`
    : null

  return (
    <Panel className={styles.root}>
      <TopBar label="Speed Trials" onBack={onExit} />
      <div className={styles.body}>
        <ul className={styles.tiles}>
          <li>
            <Key className={styles.tile} onClick={() => onStart(SPRINT)}>
              <Heptanum value={1} className={styles.num} />
              <span className={styles.tileTitle}>Sprint</span>
              <span className={styles.tileBlurb}>
                10 solves
                {sprintHint && <span className={styles.bestHint}> · {sprintHint}</span>}
              </span>
              <span className={styles.arrow}>›</span>
            </Key>
          </li>
          <li>
            <Key className={styles.tile} onClick={() => onStart(MARATHON)}>
              <Heptanum value={2} className={styles.num} />
              <span className={styles.tileTitle}>Marathon</span>
              <span className={styles.tileBlurb}>
                10 minutes
                {marathonHint && <span className={styles.bestHint}> · {marathonHint}</span>}
              </span>
              <span className={styles.arrow}>›</span>
            </Key>
          </li>
          <li>
            <Key className={styles.tile} onClick={() => onStart(CHALLENGE)}>
              <Heptanum value={3} className={styles.num} />
              <span className={styles.tileTitle}>Challenge</span>
              <span className={styles.tileBlurb}>
                Countdown with time decay
              </span>
              <span className={styles.arrow}>›</span>
            </Key>
          </li>
          <li>
            <Key className={styles.tile} onClick={() => setVariant('custom')}>
              <Heptanum value={4} className={styles.num} />
              <span className={styles.tileTitle}>Custom</span>
              <span className={styles.tileBlurb}>Pick count or time</span>
              <span className={styles.arrow}>›</span>
            </Key>
          </li>
        </ul>

        <RangeSelector
          rangeId={rangeId}
          onChange={onRangeChange}
          className={styles.rangeGroup}
        />
      </div>
    </Panel>
  )
}
