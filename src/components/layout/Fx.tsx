import type { CSSProperties } from 'react'
import styles from './Fx.module.css'

const embers = Array.from({ length: 16 }, (_, i) => ({
  '--x': `${(i * 59) % 100}%`,
  '--drift': `${((i * 53) % 120) - 60}px`,
  '--delay': `${((i * 0.73) % 9).toFixed(2)}s`,
  '--life': `${7 + ((i * 1.3) % 6)}s`,
  '--size': `${2 + (i % 3)}px`,
})) as CSSProperties[]

export function Fx({ cut, embers: on }: { cut: number; embers: boolean }) {
  return (
    <div className={styles.fx} aria-hidden>
      {on && embers.map((style, i) => (
        <span key={i} className={styles.ember} style={style} />
      ))}
      <div key={cut} className={styles.heat} />
    </div>
  )
}
