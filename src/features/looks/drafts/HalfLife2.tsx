import { rebelOutpost } from '../../../data/art'
import { headline, menu } from '../content'
import { Go, Mark } from '../shared'
import s from './HalfLife2.module.css'

export function HalfLife2() {
  return (
    <div className={s.root}>
      <img src={rebelOutpost} alt="" className={s.art} />
      <h1 className={s.title}>
        Lambda Wars <Mark size={92} />
      </h1>
      <nav className={s.menu}>
        <Go to="mission/sp_radio_tower">
          Continue <small>Radio Tower</small>
        </Go>
        {menu.map(m => (
          <Go key={m.to} to={m.to}>
            {m.label}
          </Go>
        ))}
        <Go>Quit</Go>
      </nav>
      <Go to="profile" className={s.friends}>
        Gordon <i /> 5 friends here
      </Go>
      <Go to="events" className={s.news}>
        <small>News</small>
        {headline}
      </Go>
    </div>
  )
}
