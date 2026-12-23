import { Hammer, LogOut, Newspaper, Settings, Shield } from 'lucide-react'
import { use } from 'react'
import { Mark } from '../kit'
import { open } from '../open'
import { Leave, World } from '../stage'
import { Talk } from '../Talk'
import s from './MainMenu.module.css'

const items = [
  { label: 'Factions', to: 'factions', icon: Shield },
  { label: 'News', to: 'events', icon: Newspaper },
  { label: 'Workshop', to: 'workshop', icon: Hammer },
  { label: 'Settings', to: 'settings', icon: Settings },
]

export function MainMenu() {
  return (
    <>
      <div className={s.shade} />
      <div className={s.head}>
        <Mark size={84} />
        <h1>Lambda Wars</h1>
      </div>
      <nav className={s.menu}>
        <button type="button" className={s.play} onClick={open('looks/2')}>
          Play <small>23 games open</small>
        </button>
        <button type="button" className={s.resume} onClick={open('mission/sp_radio_tower')}>
          Continue <small>Radio Tower</small>
        </button>
        {items.map(({ label, to, icon: Icon }) => (
          <button key={to} type="button" onClick={open(to)}>
            {label} <Icon size={30} aria-hidden />
          </button>
        ))}
        <Quit />
      </nav>
      <Talk title="Global chat" hint="Message everyone" className={s.talk} {...use(World)} />
    </>
  )
}

function Quit() {
  return (
    <button type="button" className={s.quit} onClick={use(Leave)}>
      Quit <LogOut size={30} aria-hidden />
    </button>
  )
}
