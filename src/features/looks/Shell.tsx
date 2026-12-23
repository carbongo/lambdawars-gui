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
import { Leave, Stage } from './stage'
import { Swap } from './Swap'
import { Talk } from './Talk'
import { useTalk, type Line } from './useTalk'
import kit from './kit.module.css'
import s from './Shell.module.css'

const links = [
  { label: 'Factions', to: 'factions' },
  { label: 'News', to: 'events' },
  { label: 'Workshop', to: 'workshop' },
  { label: 'Settings', to: 'settings' },
]
const said = chat.filter(m => m.channel !== 'friends').map(m => ({ who: m.author, text: m.text }))
const incoming: Line[] = [
  { who: 'Laszlo', text: 'that was close' },
  { who: 'Odessa', text: 'one spot left on Hilltop' },
  { who: 'Breen', text: 'good game, both of you' },
  { who: 'Laszlo', text: 'who wants to try Swarm Keeper?' },
]
const order = looks.map((_, i) => i)

/** What stays while screens change: the video, the top bar and the quit question. */
export function Shell({ index, playing, track }: { index: number; playing?: boolean; track?: string }) {
  const [leaving, setLeaving] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const { lines, add, onSay } = useTalk(said)
  const [heard, setHeard] = useState(0)
  const [unread, setUnread] = useState(0)
  const [talking, setTalking] = useState(false)
  const [at, setAt] = useState(index)
  const home = index === 0
  if (at !== index) {
    setAt(index)
    setTalking(false)
  }

  const hear = useEffectEvent(() => {
    add(incoming[heard])
    setHeard(heard + 1)
    if (!talking) setUnread(unread + 1)
  })
  useEffect(() => {
    if (!playing || heard === incoming.length) return
    const timer = setTimeout(() => hear(), heard ? 30_000 : 8000)
    return () => clearTimeout(timer)
  }, [playing, heard])

  const talk = (on: boolean) => {
    setTalking(on)
    if (on) setUnread(0)
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (playing === undefined) return
    if (e.key === 'Escape') setTalking(false)
    if (e.key !== 'Enter' || e.target !== document.body || leaving) return
    e.preventDefault()
    const field = stage.current!.querySelector<HTMLInputElement>('input[name=text]')
    if (field) field.focus()
    else talk(true)
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e)
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [])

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
          <Corner home={home} talking={talking} unread={unread} onTalk={() => talk(!talking)} onQuit={() => setLeaving(true)} />
          <Song track={track} home={home} />
          {talking && <Talk title="Global chat" hint="Message everyone" focused className={cx(s.talk, home && s.low)} lines={lines} onSay={onSay} />}
          {leaving && <Quitting onClose={() => setLeaving(false)} />}
        </div>
      </Leave>
    </Stage>
  )
}

type CornerProps = { home: boolean; talking: boolean; unread: number; onTalk: () => void; onQuit: () => void }

function Corner({ home, talking, unread, onTalk, onQuit }: CornerProps) {
  return (
    <div className={cx(s.corner, home && s.athome)}>
      <button type="button" aria-expanded={talking} className={cx(talking && s.on)} onClick={onTalk}>
        <span key={unread} className={cx(s.bubble, unread > 0 && s.unread)}>
          <MessageSquare size={26} aria-label={unread ? 'New messages' : undefined} aria-hidden={!unread} />
        </span>
        Chat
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

function Song({ track, home }: { track?: string; home: boolean }) {
  const musicon = useSettings().values.musicon !== false
  const Icon = musicon ? Music : VolumeX
  return (
    <button type="button" className={cx(s.song, home && s.raised)} title={musicon ? 'Turn music off' : 'Turn music on'} onClick={() => settings.set({ musicon: !musicon })}>
      {musicon ? (track ?? 'Music') : 'Music off'} <Icon size={24} aria-hidden />
    </button>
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
