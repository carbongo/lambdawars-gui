import { MessageSquare, Music, Power, VolumeX } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Avatar } from '../../components/ui/Avatar'
import { chat, friends, player } from '../../data/mock'
import { cx } from '../../lib/cx'
import { settings, useSettings } from '../settings/store'
import { Ask } from './Ask'
import { Backdrop } from './Backdrop'
import { Mark } from './kit'
import { Notes } from './Notes'
import { backTo, open } from './open'
import { People } from './People'
import { find, looks } from './screens'
import { Leave, Live, Stage } from './stage'
import { Swap } from './Swap'
import { Tabs } from './Tabs'
import { Talk } from './Talk'
import { useTalk, type Line } from './useTalk'
import kit from './kit.module.css'
import s from './Shell.module.css'

const links = [
  { label: 'Play', to: 'play' },
  { label: 'Factions', to: 'factions' },
  { label: 'News', to: 'events' },
  { label: 'Workshop', to: 'workshop' },
  { label: 'Settings', to: 'settings' },
]
const from = (channel: 'everyone' | 'friends') => chat.filter(m => (m.channel ?? 'everyone') === channel).map(m => ({ who: m.author, text: m.text }))
const said = { everyone: from('everyone'), friends: from('friends') }
const incoming: Line[] = [
  { who: 'Laszlo', text: 'that was close' },
  { who: 'Odessa', text: 'one spot left on Hilltop' },
  { who: 'Breen', text: 'good game, both of you' },
  { who: 'Laszlo', text: 'who wants to try Swarm Keeper?' },
]
const channels: { id: Channel; label: string }[] = [
  { id: 'everyone', label: 'Everyone' },
  { id: 'friends', label: 'Friends' },
]
type Channel = keyof typeof said
const rank = (id: string) => looks.findIndex(l => l.route === id.split('/')[0])
const here = friends.filter(f => f.presence !== 'offline').length

/** What stays while screens change: the video, the top bar, chat, friends and the quit question. */
export function Shell({ path, playing, track }: { path: string; playing?: boolean; track?: string }) {
  const { look, id } = find(path)!
  const live = playing !== undefined
  const [leaving, setLeaving] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const everyone = useTalk(said.everyone)
  const close = useTalk(said.friends)
  const [channel, setChannel] = useState<Channel>('everyone')
  const [heard, setHeard] = useState(0)
  const [unread, setUnread] = useState(0)
  const [panel, setPanel] = useState<'chat' | 'friends'>()
  const [at, setAt] = useState(id)
  const home = look.route === 'home'
  if (at !== id) {
    setAt(id)
    setPanel(undefined)
  }

  const hear = useEffectEvent(() => {
    everyone.add(incoming[heard])
    setHeard(heard + 1)
    if (panel !== 'chat') setUnread(unread + 1)
  })
  useEffect(() => {
    if (!playing || heard === incoming.length) return
    const timer = setTimeout(() => hear(), heard ? 30_000 : 8000)
    return () => clearTimeout(timer)
  }, [playing, heard])

  const show = (next?: typeof panel) => {
    setPanel(next)
    if (next === 'chat') setUnread(0)
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (!live || look.full || leaving) return
    if (e.key === 'Escape') {
      if (panel) return setPanel(undefined)
      if (isField(e.target)) return (e.target as HTMLElement).blur()
      if (!home) backTo(look.parent!)()
    }
    if (e.key !== 'Enter' || e.target !== document.body) return
    e.preventDefault()
    const field = stage.current!.querySelector<HTMLInputElement>('input[name=text]')
    if (field) field.focus()
    else show('chat')
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e)
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [])

  const talk = channel === 'everyone' ? everyone : close
  return (
    <Live value={live}>
      <Stage value={stage}>
        <Leave value={() => setLeaving(true)}>
          <div ref={stage} className={kit.scene}>
            <Backdrop playing={live ? playing && !look.full : undefined} dim={!home} />
            <Swap id={id} rank={rank}>
              {shown => <View id={shown} path={path} />}
            </Swap>
            <header className={cx(s.bar, (home || look.full) && s.away)} inert={home || look.full}>
              <button type="button" aria-label="Main menu" className={s.home} onClick={open('home')}>
                <Mark size={52} />
              </button>
              {links.map(l => (
                <button key={l.to} type="button" className={cx(l.to === look.section && s.here)} onClick={open(l.to)}>
                  {l.label}
                </button>
              ))}
            </header>
            {!look.full && (
              <>
                <Corner home={home} panel={panel} unread={unread} onPanel={p => show(panel === p ? undefined : p)} onQuit={() => setLeaving(true)} />
                <Song track={track} />
              </>
            )}
            {panel === 'chat' && (
              <Talk
                key={channel}
                title={<Tabs tabs={channels} value={channel} onChange={setChannel} className={s.channels} />}
                hint={channel === 'everyone' ? 'Message everyone' : 'Message your friends'}
                focused
                className={cx(s.talk, home && s.low)}
                {...talk}
              />
            )}
            {panel === 'friends' && <People className={cx(s.talk, home && s.low)} />}
            {live && <Notes />}
            {leaving && (
              <Ask title="Leave Lambda Wars?" stay="Stay" go="Quit game" onGo={() => setLeaving(false)} onClose={() => setLeaving(false)}>
                Your settings are saved. See you on the battlefield.
              </Ask>
            )}
          </div>
        </Leave>
      </Stage>
    </Live>
  )
}

const isField = (el: EventTarget | null) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement

/** Keeps its last argument while it slides away. */
function View({ id, path }: { id: string; path: string }) {
  const [kept, setKept] = useState(path)
  const now = find(path)!
  if (now.id === id && kept !== path) setKept(path)
  const { look, arg } = find(kept)!
  return <look.Screen arg={arg} />
}

type CornerProps = { home: boolean; panel?: 'chat' | 'friends'; unread: number; onPanel: (panel: 'chat' | 'friends') => void; onQuit: () => void }

function Corner({ home, panel, unread, onPanel, onQuit }: CornerProps) {
  return (
    <div className={cx(s.corner, home && s.athome)}>
      <button type="button" aria-expanded={panel === 'chat'} className={cx(panel === 'chat' && s.on)} onClick={() => onPanel('chat')}>
        <span key={unread} className={cx(s.bubble, unread > 0 && s.unread)}>
          <MessageSquare size={26} aria-label={unread ? 'New messages' : undefined} aria-hidden={!unread} />
        </span>
        Chat
      </button>
      <button type="button" aria-expanded={panel === 'friends'} className={cx(panel === 'friends' && s.on)} onClick={() => onPanel('friends')}>
        {here} friends here <Avatar name={player.name} src={player.avatar} size={44} />
      </button>
      <button type="button" aria-label="Quit" title="Quit" className={s.inbar} inert={home} onClick={onQuit}>
        <Power size={30} aria-hidden />
      </button>
    </div>
  )
}

function Song({ track }: { track?: string }) {
  const musicon = useSettings().values.musicon !== false
  const Icon = musicon ? Music : VolumeX
  return (
    <button type="button" className={s.song} title={musicon ? 'Turn music off' : 'Turn music on'} onClick={() => settings.set({ musicon: !musicon })}>
      {musicon ? (track ?? 'Music') : 'Music off'} <Icon size={24} aria-hidden />
    </button>
  )
}
