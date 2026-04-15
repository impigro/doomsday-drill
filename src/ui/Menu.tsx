import { useState } from 'react'
import { Cheatsheet } from './Cheatsheet'
import { DateDisplay } from './DateDisplay'
import { Key } from './Key'
import { Panel } from './Panel'
import {
  NORMAL_RANGE,
  WIDE_RANGE,
  EXTREME_RANGE,
} from '@/engine/randomDate'
import type { YearRange } from '@/engine/randomDate'
import styles from './Menu.module.css'

export type ModeId = 'stepByStep' | 'speedRun' | 'challenge' | 'stepDrill'

type RangeId = 'normal' | 'wide' | 'extreme'

type RangeEntry = { id: RangeId; label: string; range: YearRange }

const RANGES: RangeEntry[] = [
  { id: 'normal', label: '1900 – 2100', range: NORMAL_RANGE },
  { id: 'wide', label: '1500 – 2500', range: WIDE_RANGE },
  { id: 'extreme', label: '0 – 5000', range: EXTREME_RANGE },
]

type ModeEntry = {
  id: ModeId
  roman: string
  title: string
  blurb: string
  available: boolean
}

const MODES: ModeEntry[] = [
  {
    id: 'stepByStep',
    roman: 'I',
    title: 'Step by Step',
    blurb: 'Guided solve through the algorithm.',
    available: true,
  },
  {
    id: 'speedRun',
    roman: 'II',
    title: 'Speed Run',
    blurb: 'Pick the final day.',
    available: false,
  },
  {
    id: 'challenge',
    roman: 'III',
    title: 'Challenge',
    blurb: 'Timed. +5s correct, −5s wrong.',
    available: false,
  },
  {
    id: 'stepDrill',
    roman: 'IV',
    title: 'Step Drill',
    blurb: 'Grind a single step.',
    available: false,
  },
]

type Props = {
  onSelect: (mode: ModeId, range: YearRange) => void
}

export function Menu({ onSelect }: Props) {
  const today = new Date()
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false)
  const [rangeId, setRangeId] = useState<RangeId>('normal')
  const selectedRange = RANGES.find((r) => r.id === rangeId) ?? RANGES[0]

  return (
    <>
      <Panel className={styles.root}>
        <Key
          icon
          className={styles.cheatFab}
          onClick={() => setCheatsheetOpen(true)}
          aria-label="Cheatsheet"
          title="Cheatsheet"
        >
          𝒾
        </Key>
        <main className={styles.body}>
          <Panel variant="inset" className={styles.nameplate}>
            <p className={styles.nameplateSmall}>— No. 1 —</p>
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
                  onClick={() => m.available && onSelect(m.id, selectedRange.range)}
                >
                  <span className={styles.num}>{m.roman}</span>
                  <span className={styles.modeBody}>
                    <span className={styles.modeName}>{m.title}</span>
                    <span className={styles.modeDesc}>{m.blurb}</span>
                  </span>
                  {m.available ? <span className={styles.arrow}>›</span> : null}
                </Key>
              </li>
            ))}
          </ul>

          <div className={styles.rangeGroup} role="radiogroup" aria-label="Year range">
            <p className={styles.rangeLabel}>— Year Range —</p>
            <div className={styles.ranges}>
              {RANGES.map((r) => {
                const isActive = r.id === rangeId
                return (
                  <Key
                    key={r.id}
                    className={styles.rangeKey}
                    tone={isActive ? 'correct' : 'default'}
                    onClick={() => setRangeId(r.id)}
                    role="radio"
                    aria-checked={isActive}
                  >
                    {r.label}
                  </Key>
                )
              })}
            </div>
          </div>
        </main>
      </Panel>
      <Cheatsheet open={cheatsheetOpen} onClose={() => setCheatsheetOpen(false)} />
    </>
  )
}
