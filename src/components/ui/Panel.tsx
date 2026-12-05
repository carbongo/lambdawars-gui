import type { ComponentPropsWithoutRef, ElementType } from 'react'
import { cx } from '../../lib/cx'
import styles from './Panel.module.css'

type PanelProps<T extends ElementType> = { as?: T; interactive?: boolean } & ComponentPropsWithoutRef<T>

export function Panel<T extends ElementType = 'div'>({ as, interactive, className, ...rest }: PanelProps<T>) {
  const Tag: ElementType = as ?? 'div'
  return <Tag className={cx(styles.panel, interactive && styles.interactive, className)} {...rest} />
}
