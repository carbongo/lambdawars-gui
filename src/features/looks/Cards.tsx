import type { Mode } from '../../data/types'
import { cx } from '../../lib/cx'
import { open } from './open'
import s from './Cards.module.css'

const pictures = import.meta.glob<string>('../../assets/modes/*.webp', { eager: true, import: 'default' })
const picture = (id: string, part: 'unit' | 'scene') => pictures[`../../assets/modes/${id}-${part}.webp`]

/** One unit per mode in front of the place it fights in; the description comes up when pointed at. */
export function Cards({ modes }: { modes: Mode[] }) {
  return (
    <div className={cx(s.grid, modes.length < 4 && s.few)}>
      {modes.map(m => (
        <button key={m.id} type="button" className={s.card} onClick={open('looks/3')}>
          <img src={picture(m.id, 'scene')} alt="" className={s.scene} />
          <img src={picture(m.id, 'unit')} alt="" className={s.unit} />
          <span className={s.text}>
            <small>{m.eyebrow}</small>
            <b>{m.title}</b>
            <span className={s.more}>
              <span>{m.summary}</span>
            </span>
          </span>
        </button>
      ))}
    </div>
  )
}
