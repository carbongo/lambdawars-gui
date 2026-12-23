import { Hammer, LogOut, Newspaper, Settings, Shield } from 'lucide-react'
import { use } from 'react'
import { cleanTitle, events } from '../../events/events'
import { Community } from '../Community'
import { Mark } from '../kit'
import { open } from '../open'
import { Leave } from '../stage'
import s from './MainMenu.module.css'

const items = [
  { label: 'Factions', to: 'factions', icon: Shield },
  { label: 'News', to: 'events', icon: Newspaper },
  { label: 'Workshop', to: 'workshop', icon: Hammer },
  { label: 'Settings', to: 'settings', icon: Settings },
]

const when = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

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
      <aside className={s.aside}>
        <h2>Latest news</h2>
        {events.slice(0, 3).map(e => (
          <button key={e.id} type="button" onClick={open(`events/${e.id}`)}>
            <span>{cleanTitle(e.title).replace(/^Lambda Wars (?=patch)/i, '')}</span> <small>{when(e.date)}</small>
          </button>
        ))}
        <Community />
      </aside>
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
