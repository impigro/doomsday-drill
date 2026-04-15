import { Flap } from './Flap'
import { Panel } from './Panel'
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
  return (
    <Panel variant="inset" className={classes}>
      <Flap className={`${styles.flap} ${styles.day}`}>
        {day.toString().padStart(2, '0')}
      </Flap>
      <Flap className={`${styles.flap} ${styles.mo}`}>{MONTH_ABBR[month - 1]}</Flap>
      <Flap className={`${styles.flap} ${styles.yr}`}>{year}</Flap>
    </Panel>
  )
}
