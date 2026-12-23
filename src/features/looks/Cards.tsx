import type { Mode } from '../../data/types'
import { cx } from '../../lib/cx'
import { open } from './open'
import { scene, modeUnit } from './pictures'
import s from './Cards.module.css'

/** One unit per mode in front of the place it fights in; the description comes up when pointed at. */
export function Cards({ modes }: { modes: Mode[] }) {
  return (
    <div className={cx(s.grid, modes.length < 4 && s.few)}>
      {modes.map(m => (
        <button key={m.id} type="button" className={s.card} onClick={open(m.to!)}>
          <img src={scene(m.id)} alt="" className={s.scene} />
          <img src={modeUnit(m.id)} alt="" className={s.unit} />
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
