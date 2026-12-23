import type { ReactNode } from 'react'
import { colours, type ColourId } from '../../data/game'
import { cx } from '../../lib/cx'
import s from './Swatches.module.css'

type SwatchesProps = { value: string; without?: ColourId[]; children?: ReactNode; onPick: (colour: (typeof colours)[number]) => void }

/** The game's colours, for inside a Drop. */
export function Swatches({ value, without = [], children, onPick }: SwatchesProps) {
  return (
    <div className={s.swatches}>
      {colours
        .filter(c => c.hex === value || !without.includes(c.id))
        .map(c => (
          <button key={c.id} type="button" title={c.name} aria-label={c.name} className={cx(c.hex === value && s.chosen)} style={{ background: c.hex }} onClick={() => onPick(c)} />
        ))}
      {children}
    </div>
  )
}
