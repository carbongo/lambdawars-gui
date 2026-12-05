import { ChevronDown } from 'lucide-react'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import styles from './Picker.module.css'

type PickerProps = {
  label: string
  trigger: ReactNode
  disabled?: boolean
  className?: string
  children: (close: () => void) => ReactNode
}

export function Picker({ label, trigger, disabled, className, children }: PickerProps) {
  const id = `pick${useId().replace(/[^a-z0-9]/gi, '')}`

  return (
    <>
      <button
        type="button"
        className={cx(styles.trigger, className)}
        popoverTarget={id}
        disabled={disabled}
        title={label}
        style={{ anchorName: `--${id}` } as CSSProperties}
      >
        {trigger}
        {!disabled && <ChevronDown className={styles.chevron} size={16} aria-hidden />}
      </button>
      <div id={id} popover="auto" className={styles.popover} style={{ positionAnchor: `--${id}` } as CSSProperties}>
        {children(() => document.getElementById(id)?.hidePopover())}
      </div>
    </>
  )
}

type OptionProps = { selected?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }

export function PickerOption({ selected, disabled, onClick, children }: OptionProps) {
  return (
    <button type="button" className={cx(styles.option, selected && styles.selected)} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  )
}
