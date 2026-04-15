import type { HTMLAttributes, ReactNode } from 'react'
import styles from './Panel.module.css'

type Variant = 'panel' | 'inset'

type Props = HTMLAttributes<HTMLDivElement> & {
  variant?: Variant
  children: ReactNode
}

export function Panel({ variant = 'panel', className, children, ...rest }: Props) {
  const classes = [styles[variant], className].filter(Boolean).join(' ')
  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  )
}
