import type { CSSProperties } from 'react'
import type { Mode } from '../../../data/types'
import { cx } from '../../../lib/cx'
import { open } from '../open'
import { artOf } from './modes'
import type { Picture } from './pictures'
import s from './Cards.module.css'

/** One big picture per mode with its name on top; the description comes up when pointed at. */
export function Cards({ modes, picture: Picture }: { modes: Mode[]; picture: Picture }) {
  return (
    <div className={cx(s.grid, modes.length < 4 && s.few)}>
      {modes.map(m => (
        <button key={m.id} type="button" className={s.card} style={{ '--colour': artOf[m.id].colour } as CSSProperties} onClick={open('looks/3')}>
          <Picture mode={m} art={artOf[m.id]} />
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
