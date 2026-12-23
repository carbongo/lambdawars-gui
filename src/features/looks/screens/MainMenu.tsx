import { Hammer, Newspaper, Settings, Shield } from 'lucide-react'
import room from '../../../assets/looks/room.jpg'
import quiet from '../../../assets/looks/room-quiet.jpg'
import { settings, useSettings } from '../../settings/store'
import { Enamel, Plate, Scene } from '../kit'
import { open } from '../open'
import s from './MainMenu.module.css'

const items = [
  { label: 'Factions', to: 'factions', icon: Shield },
  { label: 'News', to: 'events', icon: Newspaper },
  { label: 'Workshop', to: 'workshop', icon: Hammer },
  { label: 'Settings', to: 'settings', icon: Settings },
]

export function MainMenu() {
  const { musicon, volume } = useSettings().values as { musicon: boolean; volume: number }
  const louder = (by: number) => settings.set({ volume: (volume + by + 110) % 110 })
  return (
    <Scene image={room}>
      <Plate x={96} y={110} w={600} h={860} neon bolts className={s.menu}>
        <h1>Lambda Wars</h1>
        <Enamel className={s.play} onClick={open('looks/2')}>
          Play <small>23 games open</small>
        </Enamel>
        <nav>
          {items.map(({ label, to, icon: Icon }) => (
            <button key={to} type="button" onClick={open(to)}>
              <Icon size={30} aria-hidden /> {label}
            </button>
          ))}
        </nav>
      </Plate>

      <button type="button" className={s.tv} onClick={open('mission/sp_radio_tower')}>
        <small>Continue</small>
        Radio Tower
      </button>
      <button type="button" className={s.radio} onClick={open('profile')}>
        <small>Friends</small>5 here now
      </button>

      <button
        type="button"
        role="switch"
        aria-label="Music"
        aria-checked={musicon}
        className={s.music}
        style={musicon ? undefined : { backgroundImage: `url(${quiet})` }}
        onClick={() => settings.set({ musicon: !musicon })}
      />
      <button type="button" aria-label={`Volume ${volume}`} title={`Volume ${volume}`} className={s.volume} onClick={() => louder(10)}>
        <i style={{ rotate: `${volume * 2.7 - 135}deg` }} />
      </button>
      <button type="button" aria-label="Quit" className={s.quit} />
    </Scene>
  )
}
