import { useState } from 'react'
import wall from '../../../assets/looks/wall.jpg'
import { cx } from '../../../lib/cx'
import { categories } from '../../play/categories'
import { Neon, Plate, Press, Rail, Scene } from '../kit'
import { open } from '../open'
import s from './Play.module.css'

const LEFT = 96
const TOP = 260
const spots = [
  { x: LEFT, y: TOP, w: 700, h: 730 },
  { x: 820, y: TOP, w: 490, h: 353 },
  { x: 1334, y: TOP, w: 490, h: 353 },
  { x: 820, y: TOP + 377, w: 490, h: 353 },
  { x: 1334, y: TOP + 377, w: 490, h: 353 },
]

export function Play() {
  const [id, setId] = useState(categories[0].id)
  const { modes } = categories.find(c => c.id === id)!
  return (
    <Scene image={wall}>
      <Rail />
      <nav className={s.tabs}>
        {categories.map(c => (
          <Press key={c.id} className={cx(s.tab, c.id === id && s.on)} onClick={() => setId(c.id)}>
            <c.icon size={26} aria-hidden /> {c.label}
            {c.id === id && <Neon flat />}
          </Press>
        ))}
      </nav>
      {modes.slice(0, spots.length).map((m, i) => (
        <Plate key={m.id} {...spots[i]}>
          <button type="button" className={cx(s.card, i === 0 && s.big)} onClick={open('looks/3')}>
            <i>
              <img src={m.image} alt="" />
            </i>
            <span>
              <small>{m.eyebrow}</small>
              <b>{m.title}</b>
              {i === 0 && m.summary}
            </span>
          </button>
        </Plate>
      ))}
    </Scene>
  )
}
