import type { CSSProperties } from 'react'
import styles from './Avatar.module.css'

const hue = (name: string) => [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0)

export function Avatar({ name, src, size = 36 }: { name: string; src?: string; size?: number }) {
  return (
    <span className={styles.avatar} style={{ width: size, height: size, fontSize: Math.max(15, size * 0.4), '--hue': hue(name) } as CSSProperties}>
      {src ? <img src={src} alt="" /> : <span className={styles.initial}>{name[0]}</span>}
    </span>
  )
}
