import type { ComponentPropsWithoutRef } from 'react'
import { cx } from '../../lib/cx'
import type { Icon } from './icon'
import styles from './Button.module.css'

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  icon?: Icon
  label: string
  variant?: 'icon' | 'quiet' | 'accent' | 'cta' | 'outline'
  badge?: string | number
  small?: boolean
}

export function Button({ icon: IconSvg, label, variant = 'icon', badge, small, className, ...rest }: ButtonProps) {
  const iconOnly = variant === 'icon'
  return (
    <button
      type="button"
      className={cx(styles.button, styles[variant], small && styles.small, className)}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      {...rest}
    >
      {IconSvg && <IconSvg size={iconOnly ? 20 : 18} aria-hidden />}
      {!iconOnly && <span>{label}</span>}
      {badge !== undefined && <span className={styles.badge}>{badge}</span>}
    </button>
  )
}
