import { cx } from '../../lib/cx'
import styles from './Toggle.module.css'

type ToggleProps = { value: boolean; onChange: (value: boolean) => void; label: string; disabled?: boolean }

export function Toggle({ value, onChange, label, disabled }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={label}
      disabled={disabled}
      className={cx(styles.toggle, value && styles.on)}
      onClick={() => onChange(!value)}
    >
      <span className={styles.knob} />
      <span className={styles.text}>{value ? 'On' : 'Off'}</span>
    </button>
  )
}
