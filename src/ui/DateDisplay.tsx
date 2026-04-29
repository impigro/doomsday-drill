import { Flap } from './Flap'
import styles from './DateDisplay.module.css'

const MONTH_ABBR = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const

type Size = 'menu' | 'game'

type Props = {
  year: number
  month: number
  day: number
  size?: Size
}

export function DateDisplay({ year, month, day, size = 'game' }: Props) {
  const classes = [styles.well, size === 'menu' ? styles.menu : ''].filter(Boolean).join(' ')
  const dd = day.toString().padStart(2, '0')
  const mo = MONTH_ABBR[month - 1]
  return (
    <div className={classes}>
      <div className={styles.pinLeft} aria-hidden />
      <div className={styles.pinRight} aria-hidden />
      <div key={`roller-${dd}-${mo}-${year}`} className={styles.roller} aria-hidden />
      <Flap key={`d-${dd}`} className={`${styles.flap} ${styles.day}`}>
        {dd}
      </Flap>
      <Flap key={`m-${mo}`} serif className={`${styles.flap} ${styles.mo}`}>
        {mo}
      </Flap>
      <Flap key={`y-${year}`} className={`${styles.flap} ${styles.yr}`}>
        {year}
      </Flap>
    </div>
  )
}
