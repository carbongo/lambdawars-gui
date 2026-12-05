import type { CSSProperties } from 'react'
import type { Presence } from '../../data/types'
import { cx } from '../../lib/cx'
import styles from './Avatar.module.css'

type AvatarProps = { name: string; src?: string; presence?: Presence; size?: number }

const hue = (name: string) => [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0)

export function Avatar({ name, src, presence, size = 36 }: AvatarProps) {
  return (
    <span
      className={cx(styles.avatar, presence && styles[presence])}
      style={{ width: size, height: size, '--hue': hue(name) } as CSSProperties}
    >
      {src ? <img src={src} alt="" /> : <span className={styles.initial}>{name[0]}</span>}
    </span>
  )
}
