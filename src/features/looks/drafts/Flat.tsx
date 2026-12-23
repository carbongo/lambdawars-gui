import { Hammer, Newspaper, Power, Settings, Shield } from 'lucide-react'
import { battleSquare, missionRadioTower, rebelOutpost } from '../../../data/art'
import { friends } from '../../../data/mock'
import { headline } from '../content'
import { Go, Mark } from '../shared'
import s from './Flat.module.css'

const links = [
  { label: 'Factions', to: 'factions', icon: Shield },
  { label: 'News', to: 'events', icon: Newspaper },
  { label: 'Workshop', to: 'workshop', icon: Hammer },
  { label: 'Settings', to: 'settings', icon: Settings },
]

export function Flat() {
  return (
    <div className={s.root}>
      <aside className={s.side}>
        <span className={s.brand}>
          <Mark size={64} /> Lambda Wars
        </span>
        <Go to="play" className={s.play}>
          Play
        </Go>
        {links.map(({ label, to, icon: Icon }) => (
          <Go key={to} to={to} className={s.link}>
            <Icon size={28} aria-hidden /> {label}
          </Go>
        ))}
        <Go className={s.quit}>
          <Power size={28} aria-hidden /> Quit
        </Go>
      </aside>
      <Go to="mission/sp_radio_tower" className={s.hero}>
        <img src={rebelOutpost} alt="" />
      </Go>
      <div className={s.row}>
        <Go to="mission/sp_radio_tower" className={s.card}>
          <img src={missionRadioTower} alt="" />
          <span>
            <small>Continue</small>
            Radio Tower
          </span>
        </Go>
        <Go to="events" className={s.card}>
          <img src={battleSquare} alt="" />
          <span>
            <small>News</small>
            {headline}
          </span>
        </Go>
        <Go to="profile" className={s.friends}>
          <small>Friends</small>
          {friends.slice(0, 3).map(f => (
            <span key={f.id}>
              <i /> {f.name}
              <em>{f.activity ?? 'In the menu'}</em>
            </span>
          ))}
        </Go>
      </div>
    </div>
  )
}
