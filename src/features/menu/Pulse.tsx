import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { playSound } from '../../lib/sounds'
import s from './Pulse.module.css'

const beat = () => playSound('pulse')

/** Glows around a button, with a sound to each pulse, while it waits for the player; `filled` for the big amber ones. */
export function Pulse({ on, filled, children }: { on: boolean; filled?: boolean; children: ReactNode }) {
  return (
    <div className={cx(s.pulse, filled && s.filled, on && s.on)}>
      {on && <span className={s.glow} onAnimationStart={beat} onAnimationIteration={beat} />}
      {children}
    </div>
  )
}
