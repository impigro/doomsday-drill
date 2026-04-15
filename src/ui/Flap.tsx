import type { HTMLAttributes, ReactNode } from 'react'
import styles from './Flap.module.css'

type Props = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode
  serif?: boolean
}

/**
 * Split-flap tile. Consumer sizes it via the className prop (width, height,
 * font-size) — the base class provides the look (background, split line,
 * glow) but not dimensions.
 */
export function Flap({ children, serif, className, ...rest }: Props) {
  const classes = [styles.flap, serif ? styles.serif : '', className].filter(Boolean).join(' ')
  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  )
}
