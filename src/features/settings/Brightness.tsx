import type { CSSProperties } from 'react'
import { Logo } from '../../components/ui/Logo'
import { Slider } from '../../components/ui/Slider'
import styles from './Brightness.module.css'

const LEVELS = [0.05, 0.1, 0.18]
const toPercent = (gamma: number) => Math.round((2.6 - gamma) * 100)

export function Brightness({ value, onChange }: { value: number; onChange: (gamma: number) => void }) {
  const percent = toPercent(value)
  return (
    <div className={styles.brightness}>
      <div className={styles.samples} style={{ '--lift': 0.55 + percent / 90 } as CSSProperties}>
        {LEVELS.map((level, i) => (
          <span key={level} className={styles.sample} data-target={i === 1 || undefined}>
            <span style={{ opacity: level }}>
              <Logo size={64} tone="light" />
            </span>
          </span>
        ))}
      </div>
      <p className={styles.hint}>Slide until the middle sign is just visible.</p>
      <Slider label="Brightness" min={0} max={100} step={10} value={percent} format={v => `${v}%`} onChange={v => onChange(Number((2.6 - v / 100).toFixed(1)))} />
    </div>
  )
}
