import { useState } from 'react'
import { Cheatsheet } from './Cheatsheet'
import { DateDisplay } from './DateDisplay'
import { Key } from './Key'
import { Panel } from './Panel'
import { TopBar } from './TopBar'
import styles from './Menu.module.css'

export type ModeId = 'stepByStep' | 'speedRun' | 'challenge' | 'stepDrill'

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
  onSelect: (mode: ModeId) => void
}

export function Menu({ onSelect }: Props) {
  const today = new Date()
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false)

  return (
    <>
      <Panel className={styles.root}>
        <TopBar label="Doomsday" onCheatsheet={() => setCheatsheetOpen(true)} />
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
                  onClick={() => m.available && onSelect(m.id)}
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
        </main>
      </Panel>
      <Cheatsheet open={cheatsheetOpen} onClose={() => setCheatsheetOpen(false)} />
    </>
  )
}
