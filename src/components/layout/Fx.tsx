import type { CSSProperties } from 'react'
import styles from './Fx.module.css'

const embers = Array.from({ length: 32 }, (_, i) => ({
  '--x': `${(i * 37) % 100}%`,
  '--drift': `${((i * 53) % 120) - 60}px`,
  '--delay': `${((i * 0.73) % 9).toFixed(2)}s`,
  '--life': `${7 + ((i * 1.3) % 6)}s`,
  '--size': `${2 + (i % 3)}px`,
})) as CSSProperties[]

export function Fx({ cut }: { cut: number }) {
  return (
    <div className={styles.fx} aria-hidden>
      <div className={styles.rays} />
      <div className={styles.flare} />
      <div className={styles.embers}>
        {embers.map((style, i) => (
          <span key={i} style={style} />
        ))}
      </div>
      <div className={styles.leak} />
      <div className={styles.grid} />
      <div className={styles.scan} />
      <div className={styles.grain} />
      <div className={styles.letterbox} />
      <div key={cut} className={styles.cut} />
    </div>
  )
}
