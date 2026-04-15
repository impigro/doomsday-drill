import { Key } from './Key'
import styles from './TopBar.module.css'

type Props = {
  label: string
  onBack?: () => void
  onCheatsheet?: () => void
}

export function TopBar({ label, onBack, onCheatsheet }: Props) {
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
      <span className={styles.slot}>
        <Key
          icon
          className={styles.cheat}
          onClick={onCheatsheet}
          aria-label="Cheatsheet"
          title="Cheatsheet"
        >
          𝒾
        </Key>
      </span>
    </header>
  )
}
