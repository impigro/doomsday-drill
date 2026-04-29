import { useMuted } from '@/hooks/useMuted'
import { Key } from './Key'
import styles from './TopBar.module.css'

type Props = {
  label: string
  onBack?: () => void
  onCheatsheet?: () => void
}

export function TopBar({ label, onBack, onCheatsheet }: Props) {
  const { muted, toggle: toggleMute } = useMuted()
  return (
    <header className={styles.bar}>
      <span className={styles.slot}>
        {onBack ? (
          <Key icon onClick={onBack} aria-label="Back">
            ‹
          </Key>
        ) : null}
      </span>
      <span className={styles.label}>— {label} —</span>
      <span className={styles.slotEnd}>
        <Key
          icon
          className={styles.cheat}
          onClick={onCheatsheet}
          aria-label="Cheatsheet"
          title="Cheatsheet"
        >
          ✎
        </Key>
        <Key
          icon
          className={styles.audio}
          onClick={toggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          title={muted ? 'Unmute' : 'Mute'}
          style={muted ? { opacity: 0.4 } : undefined}
        >
          ♪
        </Key>
      </span>
    </header>
  )
}
