import { useState } from 'react'
import { useMuted } from '@/hooks/useMuted'
import { Cheatsheet } from './Cheatsheet'
import { DateDisplay } from './DateDisplay'
import { Heptanum } from './Heptanum'
import { History } from './History'
import { Key } from './Key'
import { Panel } from './Panel'
import { RangeSelector } from './RangeSelector'
import type { RangeId } from './ranges'
import styles from './Menu.module.css'

export type ModeId = 'stepByStep' | 'speedRun' | 'guided' | 'stepDrill'
export type MenuAction = 'help' | 'settings' | 'audio'

type ModeEntry = {
  id: ModeId
  value: number
  title: string
  blurb: string
  available: boolean
}

const MODES: ModeEntry[] = [
  {
    id: 'guided',
    value: 1,
    title: 'Guided',
    blurb: 'Learn the algorithm.',
    available: true,
  },
  {
    id: 'stepByStep',
    value: 2,
    title: 'Three Steps',
    blurb: 'Solve the algorithm in three steps.',
    available: true,
  },
  {
    id: 'speedRun',
    value: 3,
    title: 'Speed Trials',
    blurb: 'Race the clock.',
    available: true,
  },
  {
    id: 'stepDrill',
    value: 4,
    title: 'Step Drill',
    blurb: 'Grind a single step.',
    available: true,
  },
]

type Props = {
  rangeId: RangeId
  onRangeChange: (id: RangeId) => void
  onHelp: () => void
  onSelect: (mode: ModeId) => void
}

export function Menu({ rangeId, onRangeChange, onHelp, onSelect }: Props) {
  const today = new Date()
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const { muted, toggle: toggleMute } = useMuted()

  return (
    <>
      <Panel className={styles.root}>
        <div className={styles.fabRow}>
          <Key
            className={styles.fab}
            onClick={() => setHistoryOpen(true)}
            aria-label="History"
            title="History"
          >
            <span className={styles.fabIcon}>⏱</span>
            <span className={styles.fabLabel}>History</span>
          </Key>
          <Key
            className={styles.fab}
            onClick={() => setCheatsheetOpen(true)}
            aria-label="Cheatsheet"
            title="Cheatsheet"
          >
            <span className={styles.fabIcon}>✎</span>
            <span className={`${styles.fabLabel} ${styles.fabLabelTwoLine}`}>
              Cheat
              <br />
              Sheet
            </span>
          </Key>
          <Key
            className={styles.fab}
            onClick={onHelp}
            aria-label="Help"
            title="Help"
          >
            <span className={styles.fabIcon}>?</span>
            <span className={styles.fabLabel}>Help</span>
          </Key>
          <Key className={styles.fab} disabled aria-label="Settings" title="Settings">
            <span className={styles.fabIcon}>⚙</span>
            <span className={styles.fabLabel}>Config</span>
          </Key>
          <Key
            icon
            className={`${styles.fab} ${styles.fabAudio}`}
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title={muted ? 'Unmute' : 'Mute'}
            style={muted ? { opacity: 0.4 } : undefined}
          >
            ♪
          </Key>
        </div>
        <main className={styles.body}>
          <Panel variant="inset" className={styles.nameplate}>
            <p className={styles.nameplateName}>Doomsday Drill</p>
            <p className={styles.nameplateSub}>a calendar reckoner</p>
          </Panel>

          <DateDisplay
            size="menu"
            year={today.getFullYear()}
            month={today.getMonth() + 1}
            day={today.getDate()}
          />

          <ul className={styles.modes}>
            {MODES.map((m) => (
              <li key={m.id}>
                <Key
                  className={styles.modeKey}
                  disabled={!m.available}
                  onClick={() => m.available && onSelect(m.id)}
                >
                  <Heptanum value={m.value} className={styles.num} />
                  <span className={styles.modeBody}>
                    <span className={styles.modeName}>{m.title}</span>
                    <span className={styles.modeDesc}>{m.blurb}</span>
                  </span>
                  {m.available ? <span className={styles.arrow}>›</span> : null}
                </Key>
              </li>
            ))}
          </ul>

          <RangeSelector
            rangeId={rangeId}
            onChange={onRangeChange}
            className={styles.rangeGroup}
          />
        </main>
      </Panel>
      <Cheatsheet open={cheatsheetOpen} onClose={() => setCheatsheetOpen(false)} />
      <History open={historyOpen} onClose={() => setHistoryOpen(false)} />
    </>
  )
}
