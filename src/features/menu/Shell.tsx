import { MessageSquare, Music, Power, VolumeX } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Avatar } from '../../components/ui/Avatar'
import { chat, friends, player } from '../../data/mock'
import type { Line } from '../../data/types'
import { cx } from '../../lib/cx'
import { game, useGame } from '../lobby/current'
import { glance, waitsForYou } from '../lobby/useRunning'
import { settings, useSettings } from '../settings/store'
import { Ask } from './Ask'
import { Backdrop } from './Backdrop'
import { useGameQuestions } from './useGameQuestions'
import { Mark } from './kit'
import { Notes } from './Notes'
import { backTo, open } from './open'
import { People } from './People'
import { find, screens } from './screens'
import { Pulse } from './Pulse'
import { Chatting, Leave, LeaveGame, Stage } from './stage'
import { Swap } from './Swap'
import { Tabs } from './Tabs'
import { Talk } from './Talk'
import { useTalk } from './useTalk'
import kit from './kit.module.css'
import s from './Shell.module.css'

const links = [
  { label: 'Watch', to: 'watch' },
  { label: 'Guide', to: 'factions' },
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
type Channel = keyof typeof said | 'game'
const channels: { id: Channel; label: string; hint: string }[] = [
  { id: 'game', label: 'Game', hint: 'Message this game' },
  { id: 'everyone', label: 'Everyone', hint: 'Message everyone' },
  { id: 'friends', label: 'Friends', hint: 'Message your friends' },
]
const rank = (id: string) => screens.findIndex(e => e.route === id.split('/')[0])
const here = friends.filter(f => f.presence !== 'offline').length

/** What stays while screens change: the video, the top bar, chat, friends and the quit question. */
export function Shell({ path, playing, track }: { path: string; playing: boolean; track?: string }) {
  const { entry, id } = find(path)
  const [leaving, setLeaving] = useState(false)
  const { questions, leaveGame, quit } = useGameQuestions(entry.route)
  const stage = useRef<HTMLDivElement>(null)
  const everyone = useTalk(said.everyone)
  const close = useTalk(said.friends)
  const [picked, setChannel] = useState<Channel>()
  const current = useGame()
  const together = !!current && !current.lobby.offline
  /** On its own screen the game has a chat window standing there already. */
  const standing = together && entry.route === 'lobby'
  const reach = channels.filter(c => c.id !== 'game' || together)
  const channel = reach.find(c => c.id === picked)?.id ?? (standing ? 'game' : 'everyone')
  const [heard, setHeard] = useState(0)
  const [unread, setUnread] = useState(0)
  const [panel, setPanel] = useState<'chat' | 'friends'>()
  const [at, setAt] = useState(id)
  const home = entry.route === 'home'
  if (at !== id) {
    setAt(id)
    setPanel(undefined)
    setChannel(undefined)
  }

  const hear = useEffectEvent(() => {
    everyone.add(incoming[heard])
    setHeard(heard + 1)
    if (channel !== 'everyone' || !(standing || panel === 'chat')) setUnread(unread + 1)
  })
  useEffect(() => {
    if (!playing || heard === incoming.length) return
    const timer = setTimeout(() => hear(), heard ? 30_000 : 8000)
    return () => clearTimeout(timer)
  }, [playing, heard])

  const field = () => stage.current!.querySelector<HTMLElement>('[data-say]')
  const choose = (next: Channel) => {
    setChannel(next)
    if (next === 'everyone') setUnread(0)
    field()?.focus()
  }
  const show = (next?: typeof panel) => {
    if (next === 'chat') choose('everyone')
    setPanel(next === 'chat' && standing ? undefined : next)
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (entry.full || leaving || questions) return
    if (e.key === 'Escape') {
      if (panel) return setPanel(undefined)
      if (isField(e.target)) return (e.target as HTMLElement).blur()
      if (!home) backTo(entry.parent!)()
    }
    if (e.key === 'Tab' && !e.shiftKey && e.target instanceof HTMLElement && e.target.matches('[data-say]')) {
      e.preventDefault()
      choose(reach[(reach.findIndex(c => c.id === channel) + 1) % reach.length].id)
    }
    if (e.key !== 'Enter' || e.target !== document.body) return
    e.preventDefault()
    if (field()) field()!.focus()
    else show('chat')
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e)
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [])

  const onQuit = () => quit() || setLeaving(true)
  const talks = {
    game: { lines: current?.lines ?? [], onSay: (text: string) => game.say({ who: player.name, text }) },
    everyone,
    friends: close,
  }
  const chatting = {
    id: channel,
    title: <Tabs tabs={reach} value={channel} onChange={choose} className={s.channels} />,
    hint: reach.find(c => c.id === channel)!.hint,
    lines: talks[channel].lines,
    onSay: talks[channel].onSay,
  }
  return (
    <Stage value={stage}>
      <Leave value={onQuit}>
        <LeaveGame value={leaveGame}>
          <Chatting value={chatting}>
            <div ref={stage} className={kit.scene}>
              <Backdrop playing={playing && !entry.full} dim={!home} />
              <Swap id={id} rank={rank}>
                {shown => <View id={shown} path={path} />}
              </Swap>
              <header className={cx(s.bar, (home || entry.full) && s.away)} inert={home || entry.full}>
                <button type="button" aria-label="Main menu" className={s.home} onClick={open('home')}>
                  <Mark size={52} />
                </button>
                <Playing section={entry.section} route={entry.route} />
                {links.map(l => (
                  <button key={l.to} type="button" className={cx(l.to === entry.section && s.here)} onClick={open(l.to)}>
                    {l.label}
                  </button>
                ))}
              </header>
              {!entry.full && (
                <>
                  <Corner home={home} panel={panel} unread={unread} onPanel={p => show(panel === p ? undefined : p)} onQuit={onQuit} />
                  {home && <Song track={track} />}
                </>
              )}
              {panel === 'chat' && <Talk {...chatting} focused className={cx(s.talk, home && s.low)} />}
              {panel === 'friends' && <People className={cx(s.talk, home && s.low)} />}
              <Notes />
              {questions}
              {leaving && (
                <Ask title="Leave Lambda Wars?" stay="Stay" go="Quit game" onGo={() => setLeaving(false)} onClose={() => setLeaving(false)}>
                  Your settings are saved. See you on the battlefield.
                </Ask>
              )}
            </div>
          </Chatting>
        </LeaveGame>
      </Leave>
    </Stage>
  )
}

const isField = (el: EventTarget | null) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || (el instanceof HTMLElement && el.isContentEditable)

/** Keeps its last argument while it slides away. */
function View({ id, path }: { id: string; path: string }) {
  const [kept, setKept] = useState(path)
  const now = find(path)
  if (now.id === id && kept !== path) setKept(path)
  const { entry, arg } = find(kept)
  return <entry.Screen arg={arg} />
}

/** Play, or the game being set up while the player looks around. */
function Playing({ section, route }: { section?: string; route: string }) {
  const current = useGame()
  return current ? (
    <Pulse on={route !== 'lobby' && route !== 'home' && waitsForYou(current.lobby)}>
      <button type="button" className={cx(s.yours, route === 'lobby' && s.here)} onClick={open(`lobby/${current.arg}`)}>
        Your game <small>{glance(current)}</small>
      </button>
    </Pulse>
  ) : (
    <button type="button" className={cx(section === 'play' && s.here)} onClick={open('play')}>
      Play
    </button>
  )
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
