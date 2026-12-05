import { cx } from '../../lib/cx'
import styles from './Segmented.module.css'

type SegmentedProps<T extends string> = {
  options: { id: T; label: string; disabled?: boolean }[]
  value: T
  onChange?: (id: T) => void
}

export function Segmented<T extends string>({ options, value, onChange }: SegmentedProps<T>) {
  if (!onChange) return <span className={styles.value}>{options.find(o => o.id === value)?.label}</span>
  return (
    <div className={styles.segmented} role="radiogroup">
      {options.map(o => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={o.id === value}
          className={cx(styles.option, o.id === value && styles.active)}
          disabled={o.disabled}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
