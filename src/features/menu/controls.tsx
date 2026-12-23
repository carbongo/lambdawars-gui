import { Search as Lens, X, type LucideIcon } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { cx } from '../../lib/cx'
import s from './controls.module.css'

type ActProps = { label: ReactNode; note?: ReactNode; disabled?: boolean; onClick: () => void }

/** The one amber button of a screen. */
export function Act({ label, note, disabled, onClick }: ActProps) {
  return (
    <button type="button" className={s.act} disabled={disabled} onClick={onClick}>
      {label} {note && <small>{note}</small>}
    </button>
  )
}

export function Plain({ label, icon: Icon, disabled, className, onClick }: { label: string; icon?: LucideIcon; disabled?: boolean; className?: string; onClick: () => void }) {
  return (
    <button type="button" className={cx(s.plain, className)} disabled={disabled} onClick={onClick}>
      {Icon && <Icon size={24} aria-hidden />} {label}
    </button>
  )
}

export function Search({ value, hint, onChange }: { value: string; hint: string; onChange: (text: string) => void }) {
  return (
    <label className={s.search}>
      <Lens size={24} aria-hidden />
      <input value={value} placeholder={hint} onChange={e => onChange(e.target.value)} />
      {value && (
        <button type="button" aria-label="Clear" onClick={() => onChange('')}>
          <X size={22} />
        </button>
      )}
    </label>
  )
}

export function Switch({ label, on, bare, disabled, onChange }: { label: string; on: boolean; bare?: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className={s.switch} onClick={() => onChange(!on)}>
      <i /> {!bare && label}
    </button>
  )
}

type SlideProps = { label: string; value: number; min: number; max: number; step: number; format?: (v: number) => string; disabled?: boolean; onChange: (v: number) => void }

export function Slide({ label, value, min, max, step, format, disabled, onChange }: SlideProps) {
  return (
    <span className={s.slide}>
      <input
        type="range"
        aria-label={label}
        {...{ value, min, max, step, disabled }}
        style={{ '--at': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        onChange={e => onChange(Number(e.target.value))}
      />
      <output>{format ? format(value) : value}</output>
    </span>
  )
}
