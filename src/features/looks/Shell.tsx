import { MessageSquare, Music, Power, VolumeX } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Avatar } from '../../components/ui/Avatar'
import { chat, player } from '../../data/mock'
import { cx } from '../../lib/cx'
import { settings, useSettings } from '../settings/store'
import { Backdrop } from './Backdrop'
import { Mark } from './kit'
import { looks } from './looks'
import { open } from './open'
import { Leave, Stage, World } from './stage'
import { Swap } from './Swap'
import { Talk } from './Talk'
import { useTalk } from './useTalk'
import kit from './kit.module.css'
import s from './Shell.module.css'

const links = [
  { label: 'Factions', to: 'factions' },
  { label: 'News', to: 'events' },
  { label: 'Workshop', to: 'workshop' },
  { label: 'Settings', to: 'settings' },
]
const said = chat.filter(m => m.channel !== 'friends').map(m => ({ who: m.author, text: m.text }))
const order = looks.map((_, i) => i)

/** What stays while screens change: the video, the top bar and the quit question. */
export function Shell({ index, playing, track }: { index: number; playing?: boolean; track?: string }) {
  const [leaving, setLeaving] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const world = useTalk(said)
  const [talking, setTalking] = useState(false)
  const [at, setAt] = useState(index)
  const home = index === 0
  if (at !== index) {
    setAt(index)
    setTalking(false)
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (playing === undefined) return
    if (e.key === 'Escape') setTalking(false)
    if (e.key !== 'Enter' || e.target !== document.body || leaving) return
    e.preventDefault()
    const field = stage.current!.querySelector<HTMLInputElement>('input[name=text]')
    if (field) field.focus()
    else setTalking(true)
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e)
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [])

  return (
    <Stage value={stage}>
      <World value={world}>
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
            <Corner track={track} home={home} talking={talking} onTalk={() => setTalking(!talking)} onQuit={() => setLeaving(true)} />
            {talking && <Talk title="Global chat" hint="Message everyone" focused className={s.talk} {...world} />}
            {leaving && <Quitting onClose={() => setLeaving(false)} />}
          </div>
        </Leave>
      </World>
    </Stage>
  )
}

type CornerProps = { track?: string; home: boolean; talking: boolean; onTalk: () => void; onQuit: () => void }

function Corner({ track, home, talking, onTalk, onQuit }: CornerProps) {
  const musicon = useSettings().values.musicon !== false
  return (
    <div className={cx(s.corner, home && s.athome)}>
      <button type="button" aria-expanded={talking} className={cx(s.inbar, talking && s.on)} inert={home} onClick={onTalk}>
        <MessageSquare size={26} aria-hidden /> Chat
      </button>
      <button type="button" title={musicon ? 'Turn music off' : 'Turn music on'} onClick={() => settings.set({ musicon: !musicon })}>
        {musicon ? <Music size={26} aria-hidden /> : <VolumeX size={26} aria-hidden />} {musicon ? (track ?? 'Music') : 'Music off'}
      </button>
      <button type="button" onClick={open('profile')}>
        5 friends here <Avatar name={player.name} src={player.avatar} size={44} />
      </button>
      <button type="button" aria-label="Quit" title="Quit" className={s.inbar} inert={home} onClick={onQuit}>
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
