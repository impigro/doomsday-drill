import type { ButtonHTMLAttributes, MouseEvent } from 'react'
import { playSound } from '@/audio/sounds'
import styles from './Key.module.css'

type Tone = 'default' | 'correct' | 'wrong' | 'dim'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: Tone
  icon?: boolean
  /** Suppress the default button click sound (caller plays its own). */
  silent?: boolean
}

/**
 * Bevelled physical-key button. The base look is shared across the app;
 * consumers vary size and font via className.
 */
export function Key({
  tone = 'default',
  icon,
  silent,
  className,
  type = 'button',
  disabled,
  onClick,
  children,
  ...rest
}: Props) {
  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (!silent) playSound('button')
    onClick?.(e)
  }
  const toneClass = tone === 'default' ? '' : styles[tone]
  const classes = [
    styles.key,
    icon ? styles.icon : '',
    toneClass,
    disabled && tone === 'default' ? styles.disabled : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <button type={type} className={classes} disabled={disabled} onClick={handleClick} {...rest}>
      {children}
    </button>
  )
}
