import { Hammer, LogOut, Newspaper, RotateCcw, Settings, Shield, Swords, Users } from 'lucide-react'
import village from '../../../assets/maps/hlw_village.jpg'
import { battleSquare } from '../../../data/art'
import { units } from '../../../data/units'
import { Go, Mark } from '../shared'
import s from './CommandBar.module.css'

const commands = [
  { label: 'Continue', to: 'mission/sp_radio_tower', icon: RotateCcw },
  { label: 'Factions', to: 'factions', icon: Shield },
  { label: 'News', to: 'events', icon: Newspaper },
  { label: 'Workshop', to: 'workshop', icon: Hammer },
  { label: 'Friends', to: 'profile', icon: Users },
  { label: 'Settings', to: 'settings', icon: Settings },
]
const squad = units.filter(u => u.faction === 'rebels').slice(0, 6)

export function CommandBar() {
  return (
    <div className={s.root}>
      <img src={battleSquare} alt="" className={s.art} />
      <div className={s.top}>
        <span className={s.brand}>
          <Mark size={54} /> Lambda Wars
        </span>
        <span>
          <b>1,284</b> playing <b>5</b> friends
        </span>
        <Go>
          Quit <LogOut size={24} aria-hidden />
        </Go>
      </div>
      <div className={s.bar}>
        <Go to="lobby/host-annihilation@hlw_village" className={s.map}>
          <img src={village} alt="" />
        </Go>
        <div className={s.selected}>
          <small>Last game</small>
          <strong>Village, 2v2</strong>
          <div className={s.squad}>
            {squad.map(u => (
              <Go key={u.id} to={`units/${u.id}`}>
                <img src={u.portrait} alt={u.name} />
                <i />
              </Go>
            ))}
          </div>
        </div>
        <div className={s.grid}>
          <Go to="play" className={s.play}>
            <Swords size={84} aria-hidden />
            Play
          </Go>
          {commands.map(({ label, to, icon: Icon }) => (
            <Go key={label} to={to}>
              <Icon size={46} aria-hidden />
              {label}
            </Go>
          ))}
        </div>
      </div>
    </div>
  )
}
