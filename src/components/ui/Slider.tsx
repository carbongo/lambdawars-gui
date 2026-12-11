import type { CSSProperties } from 'react'
import styles from './Slider.module.css'

type SliderProps = {
  value: number
  min: number
  max: number
  step: number
  label: string
  format?: (value: number) => string
  disabled?: boolean
  onChange: (value: number) => void
}

export function Slider({ value, min, max, step, label, format = String, disabled, onChange }: SliderProps) {
  const fill = ((value - min) / (max - min)) * 100
  return (
    <label className={styles.slider} style={{ '--fill': `${fill}%` } as CSSProperties}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        disabled={disabled}
        onChange={e => onChange(Number(e.target.value))}
      />
      <output>{format(value)}</output>
    </label>
  )
}
