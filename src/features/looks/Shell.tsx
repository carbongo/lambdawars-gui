import { Music, Power, VolumeX } from 'lucide-react'
import { useRef, useState } from 'react'
import { Avatar } from '../../components/ui/Avatar'
import { player } from '../../data/mock'
import { cx } from '../../lib/cx'
import { settings, useSettings } from '../settings/store'
import { Backdrop } from './Backdrop'
import { Mark } from './kit'
import { looks } from './looks'
import { open } from './open'
import { Leave, Stage } from './stage'
import { Swap } from './Swap'
import kit from './kit.module.css'
import s from './Shell.module.css'

const links = [
  { label: 'Factions', to: 'factions' },
  { label: 'News', to: 'events' },
  { label: 'Workshop', to: 'workshop' },
  { label: 'Settings', to: 'settings' },
]
const order = looks.map((_, i) => i)

/** What stays while screens change: the video, the top bar and the quit question. */
export function Shell({ index, playing, track }: { index: number; playing?: boolean; track?: string }) {
  const [leaving, setLeaving] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const home = index === 0

  return (
    <Stage value={stage}>
      <Leave value={() => setLeaving(true)}>
        <div ref={stage} className={kit.scene}>
          <Backdrop playing={playing} dim={!home} />
          <Swap id={index} order={order}>
            {i => {
              const { Draft } = looks[i]
              return <Draft />
            }}
          </Swap>
          <header className={cx(s.bar, home && s.away)} inert={home}>
            <button type="button" aria-label="Main menu" className={s.home} onClick={open('looks/1')}>
              <Mark size={52} />
            </button>
            <button type="button" className={s.here} onClick={open('looks/2')}>
              Play
            </button>
            {links.map(l => (
              <button key={l.to} type="button" onClick={open(l.to)}>
                {l.label}
              </button>
            ))}
          </header>
          <Corner track={track} home={home} onQuit={() => setLeaving(true)} />
          {leaving && <Quitting onClose={() => setLeaving(false)} />}
        </div>
      </Leave>
    </Stage>
  )
}

function Corner({ track, home, onQuit }: { track?: string; home: boolean; onQuit: () => void }) {
  const musicon = useSettings().values.musicon !== false
  return (
    <div className={cx(s.corner, home && s.athome)}>
      <button type="button" title={musicon ? 'Turn music off' : 'Turn music on'} onClick={() => settings.set({ musicon: !musicon })}>
        {musicon ? <Music size={26} aria-hidden /> : <VolumeX size={26} aria-hidden />} {musicon ? (track ?? 'Music') : 'Music off'}
      </button>
      <button type="button" onClick={open('profile')}>
        5 friends here <Avatar name={player.name} src={player.avatar} size={44} />
      </button>
      <button type="button" aria-label="Quit" title="Quit" className={s.quit} inert={home} onClick={onQuit}>
        <Power size={30} aria-hidden />
      </button>
    </div>
  )
}

function Quitting({ onClose }: { onClose: () => void }) {
  return (
    <div className={s.veil} role="dialog" aria-label="Leave Lambda Wars?">
      <div className={s.ask}>
        <h2>Leave Lambda Wars?</h2>
        <button type="button" autoFocus onClick={onClose}>
          Stay
        </button>
        <button type="button" className={s.go} onClick={onClose}>
          Quit game
        </button>
      </div>
    </div>
  )
}
