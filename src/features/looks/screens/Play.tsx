import { useState } from 'react'
import { cx } from '../../../lib/cx'
import { categories } from '../../play/categories'
import { Nav, Scene } from '../kit'
import { open } from '../open'
import s from './Play.module.css'

export function Play() {
  const [id, setId] = useState(categories[0].id)
  const { modes } = categories.find(c => c.id === id)!
  return (
    <Scene dim>
      <Nav />
      <nav className={s.tabs}>
        {categories.map(c => (
          <button key={c.id} type="button" className={cx(c.id === id && s.on)} onClick={() => setId(c.id)}>
            <c.icon size={28} aria-hidden /> {c.label}
          </button>
        ))}
      </nav>
      <div className={cx(s.grid, modes.length < 4 && s.few)}>
        {modes.map(m => (
          <button key={m.id} type="button" className={s.card} onClick={open('looks/3')}>
            <span className={s.shot}>
              <img src={m.image} alt="" />
            </span>
            <span className={s.text}>
              <b>{m.title}</b>
              <small>{m.eyebrow}</small>
              <span className={s.summary}>{m.summary}</span>
            </span>
          </button>
        ))}
      </div>
    </Scene>
  )
}
