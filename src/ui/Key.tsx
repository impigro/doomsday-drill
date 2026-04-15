import type { ButtonHTMLAttributes } from 'react'
import styles from './Key.module.css'

type Tone = 'default' | 'correct' | 'wrong' | 'dim'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: Tone
  icon?: boolean
}

/**
 * Bevelled physical-key button. The base look is shared across the app;
 * consumers vary size and font via className.
 */
export function Key({
  tone = 'default',
  icon,
  className,
  type = 'button',
  disabled,
  children,
  ...rest
}: Props) {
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
    <button type={type} className={classes} disabled={disabled} {...rest}>
      {children}
    </button>
  )
}
