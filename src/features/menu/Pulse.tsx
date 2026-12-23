import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { PULSE, pulsePhase } from '../../lib/sounds'
import s from './Pulse.module.css'

/** Glows around a button in time with the sound while it waits for the player; `filled` for the big amber ones. */
export function Pulse({ on, filled, children }: { on: boolean; filled?: boolean; children: ReactNode }) {
  const time = useMemo(() => (on ? ({ '--pulse': `${PULSE}s`, '--since': `${-pulsePhase()}s` } as CSSProperties) : undefined), [on])
  return (
    <div className={cx(s.pulse, filled && s.filled, on && s.on)} style={time}>
      {on && <span className={s.glow} />}
      {children}
    </div>
  )
}
