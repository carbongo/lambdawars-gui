import { useState } from 'react'
import { battleField } from '../../../data/art'
import { cx } from '../../../lib/cx'
import { headline, modes } from '../content'
import { Go, Mark } from '../shared'
import s from './SuitDisplay.module.css'

const slots = [
  { label: 'Play', to: 'play', items: modes },
  { label: 'Factions', to: 'factions', items: ['Rebels', 'Combine', 'All units'] },
  { label: 'News', to: 'events', items: [headline, 'All news'] },
  { label: 'Workshop', to: 'workshop', items: ['Maps', 'Missions', 'Yours'] },
  { label: 'Settings', to: 'settings', items: ['Graphics', 'Sound', 'Keyboard'] },
]

export function SuitDisplay() {
  const [open, setOpen] = useState(0)
  return (
    <div className={s.root}>
      <img src={battleField} alt="" className={s.art} />
      <div className={s.tint} />
      <div className={s.slots}>
        {slots.map((slot, i) => (
          <div key={slot.label} className={cx(s.slot, i === open && s.open)}>
            <Go to={slot.to} className={s.head} onPointerEnter={() => setOpen(i)}>
              <b>{i + 1}</b>
              {slot.label}
            </Go>
            {i === open &&
              slot.items.map(item => (
                <Go key={item} to={slot.to} className={s.item}>
                  {item}
                </Go>
              ))}
          </div>
        ))}
      </div>
      <div className={s.gauges}>
        <Go to="profile">
          Friends <b>5</b>
        </Go>
        <Go to="play">
          Playing <b>1284</b>
        </Go>
      </div>
      <Mark size={110} className={s.mark} />
      <div className={cx(s.gauges, s.right)}>
        <Go to="mission/sp_radio_tower">
          Radio Tower <b>2/3</b>
        </Go>
        <Go>Quit</Go>
      </div>
    </div>
  )
}
