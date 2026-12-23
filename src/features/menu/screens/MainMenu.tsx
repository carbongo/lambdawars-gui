import { Film, Hammer, LogOut, Settings, Shield } from 'lucide-react'
import { use } from 'react'
import { cx } from '../../../lib/cx'
import { cleanTitle, events } from '../../events/events'
import { useGame } from '../../lobby/current'
import { glance, waitsForYou } from '../../lobby/useRunning'
import { Discord } from '../Discord'
import { Mark } from '../kit'
import { open } from '../open'
import { Pulse } from '../Pulse'
import { Leave } from '../stage'
import s from './MainMenu.module.css'

const items = [
  { label: 'Factions', to: 'factions', icon: Shield },
  { label: 'Watch', to: 'watch', icon: Film },
  { label: 'Workshop', to: 'workshop', icon: Hammer },
  { label: 'Settings', to: 'settings', icon: Settings },
]

const when = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export function MainMenu() {
  return (
    <>
      <div className={s.head}>
        <Mark size={84} />
        <h1>Lambda Wars</h1>
      </div>
      <nav className={s.menu}>
        <PlayButton />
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
        <header>
          <h2>Latest news</h2>
          <button type="button" onClick={open('events')}>
            All news
          </button>
        </header>
        {events.slice(0, 3).map(e => (
          <button key={e.id} type="button" onClick={open(`events/${e.id}`)}>
            <span>{cleanTitle(e.title).replace(/^Lambda Wars (?=patch)/i, '')}</span> <small>{when(e.date)}</small>
          </button>
        ))}
        <Discord />
      </aside>
    </>
  )
}

function PlayButton() {
  const current = useGame()
  return current ? (
    <Pulse filled on={waitsForYou(current.lobby)}>
      <button type="button" className={cx(s.play, s.yours)} onClick={open(`lobby/${current.arg}`)}>
        Your game <small>{glance(current)}</small>
      </button>
    </Pulse>
  ) : (
    <button type="button" className={s.play} onClick={open('play')}>
      Play <small>23 games open</small>
    </button>
  )
}

function Quit() {
  return (
    <button type="button" className={s.quit} onClick={use(Leave)}>
      Quit <LogOut size={30} aria-hidden />
    </button>
  )
}
