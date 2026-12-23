import { Bot, Check, Ellipsis, Eye, Map, Plus, Users } from 'lucide-react'
import { useEffect, useEffectEvent, useReducer, useRef, useState } from 'react'
import { Avatar } from '../../../components/ui/Avatar'
import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { access, colourHex, communityMaps, difficulties, factions, mapById, maps, modeById, modes, type Access, type GameMap, type ModeId, type Rule } from '../../../data/game'
import { me, resolveLobby } from '../../../data/lobbies'
import { friends } from '../../../data/mock'
import { startLobby } from '../../../data/session'
import { cx } from '../../../lib/cx'
import { toast } from '../../../components/ui/toast'
import { occupants, reduce, type Action, type Lobby as Game, type Occupant, type Slot } from '../../lobby/model'
import { status } from '../../lobby/status'
import { useCountdown } from '../../lobby/useCountdown'
import { isAdded, useWorkshop } from '../../workshop/store'
import { Ask } from '../Ask'
import { Act, Plain } from '../controls'
import { Ground } from '../Ground'
import { Head } from '../Head'
import { Choice, Drop, Scroll } from '../kit'
import { NextHost } from '../NextHost'
import { backTo, leaveTo, useBeforeBack, visit } from '../open'
import { Player } from '../Player'
import { Swatches } from '../Swatches'
import { Swap } from '../Swap'
import { Tabs } from '../Tabs'
import { Talk } from '../Talk'
import { teamsLabel } from '../teams'
import { useTalk } from '../useTalk'
import p from '../panes.module.css'
import s from './Lobby.module.css'

const order = ['rules', 'players'] as const

const guests: Record<string, (Occupant | undefined)[]> = {
  annihilation: [
    { id: 'alyx', name: 'Alyx', faction: 'rebels', colour: 'gold', ready: true },
    { id: 'eli', name: 'Eli', faction: 'rebels', colour: 'green', ready: true },
    undefined,
    { id: 'breen', name: 'Breen', faction: 'combine', colour: 'blue', ready: true },
    { id: 'ai1', name: 'AI', ai: 'normal', faction: 'combine', colour: 'purple', ready: true },
    { id: 'ai2', name: 'AI', ai: 'hard', faction: 'combine', colour: 'sky', ready: true },
  ],
  overrun: [
    { id: 'alyx', name: 'Alyx', faction: 'rebels', colour: 'gold', ready: true },
    { id: 'eli', name: 'Eli', faction: 'rebels', colour: 'green', ready: true },
  ],
  sandbox: [{ id: 'alyx', name: 'Alyx', faction: 'rebels', colour: 'gold', ready: true }],
}

function openLobby(arg: string): Game {
  const lobby = resolveLobby(arg === 'host-annihilation' ? `${arg}@hlw_abandoned` : arg)
  if (!arg.startsWith('host-')) return lobby
  return { ...lobby, slots: lobby.slots.map((slot, i) => ({ ...slot, occupant: i ? guests[lobby.mode]?.[i - 1] : slot.occupant })) }
}

const mine = [
  { who: 'Eli', text: 'good game everyone' },
  { who: 'Breen', text: 'rematch?' },
  { who: 'Alyx', text: "one more, I'm in" },
  { who: 'Eli', text: 'can we do Abandoned this time' },
  { who: 'Breen', text: 'fine, but I keep the AIs' },
  { who: 'Alyx', text: "they won't help you" },
  { who: 'Eli', text: 'ready when you are, Gordon' },
]

/** What has been said before you came in, by whoever is there. */
function banter(lobby: Game) {
  const names = occupants(lobby).filter(o => !o.ai && o.id !== me.id).map(o => o.name)
  if (lobby.host === me.id && lobby.mode === 'annihilation') return mine.filter(l => names.includes(l.who))
  return names.slice(0, 2).map((who, i) => ({ who, text: i ? 'good luck, have fun' : 'hey, welcome' }))
}

const isHost = (lobby: Game) => lobby.host === me.id
const seated = (lobby: Game) => lobby.slots.find(x => x.occupant?.id === me.id)
const seat = (lobby: Game): Occupant => seated(lobby)?.occupant ?? { ...me, faction: 'rebels', colour: 'orange', ready: isHost(lobby) }

type Part = { lobby: Game; dispatch: (a: Action) => void }

export function Lobby({ arg }: { arg: string }) {
  const [lobby, dispatch] = useReducer(reduce, arg, openLobby)
  const { lines, add, onSay } = useTalk(banter(lobby))
  const [tab, setTab] = useState<(typeof order)[number]>('players')
  const [hovered, setHovered] = useState<string>()
  const [removed, setRemoved] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const map = mapById(lobby.map)
  const mode = modeById(lobby.mode)
  const host = isHost(lobby)
  const others = [...occupants(lobby), ...lobby.watching].filter(x => x.id !== me.id && !('ai' in x && x.ai))
  useBeforeBack(host && !lobby.offline && others.length ? () => setLeaving(true) : undefined)

  const onHost = (id: string, name: string) => {
    dispatch({ type: 'host', id })
    add({ text: `${name} is now the host` })
  }

  useEffect(() => {
    const waiting = lobby.slots.find(x => x.occupant && x.occupant.id !== me.id && !x.occupant.ready)
    if (!waiting) return
    const id = setTimeout(() => dispatch({ type: 'update', slot: waiting.id, patch: { ready: true } }), 900)
    return () => clearTimeout(id)
  }, [lobby.slots])

  useEffect(() => {
    if (!lobby.removesYou) return
    const id = setTimeout(() => setRemoved(true), 12_000)
    return () => clearTimeout(id)
  }, [lobby.removesYou])

  const hostStarts = !host && !lobby.removesYou && !lobby.starting && !!seated(lobby)?.occupant?.ready && status(lobby).canStart
  useEffect(() => {
    if (!hostStarts) return
    const id = setTimeout(() => dispatch({ type: 'start', starting: true }), 1500)
    return () => clearTimeout(id)
  }, [hostStarts])

  return (
    <>
      <Head
        parent="play"
        title={
          host && !lobby.offline ? (
            <input className={s.name} value={lobby.name} maxLength={50} size={Math.max(8, lobby.name.length)} aria-label="Game name" title="Change the name" onChange={e => dispatch({ type: 'rename', name: e.target.value })} />
          ) : lobby.offline ? (
            'Practice game'
          ) : (
            lobby.name
          )
        }
      />

      <section className={cx(s.setup, lobby.offline && s.alone)}>
        <Tabs
          className={s.tabs}
          value={tab}
          onChange={setTab}
          tabs={[
            { id: 'rules', label: <><Map size={30} aria-hidden /> Rules <small>{mode.name}</small></> },
            { id: 'players', label: <><Users size={30} aria-hidden /> Players <small>{occupants(lobby).length} of {lobby.slots.length}</small></> },
          ]}
        />
        <Swap id={tab} rank={id => order.indexOf(id)} className={s.body}>
          {shown =>
            shown === 'players' ? (
              <Players lobby={lobby} dispatch={dispatch} onHost={onHost} hovered={hovered} onHover={setHovered} />
            ) : host ? (
              <Rules lobby={lobby} dispatch={dispatch} />
            ) : (
              <TheirRules lobby={lobby} />
            )
          }
        </Swap>
      </section>

      {!lobby.offline && (
        <>
          <Talk title="Game chat" hint="Message this game" className={s.chat} lines={lines} onSay={onSay} />
          <Friends lobby={lobby} />
        </>
      )}

      <section className={p.side}>
        <Ground lobby={lobby} size="100%" hovered={hovered} onHover={setHovered} onTake={lobby.starting ? undefined : slot => dispatch({ type: 'take', slot, me: seat(lobby) })} />
        <div className={s.about}>
          <h2>{map.name}</h2>
          <p>
            <b>{mode.name}</b> {teamsLabel(lobby)}
          </p>
        </div>
        <Glance lobby={lobby} />
        <div className={p.foot}>
          <Start arg={arg} lobby={lobby} dispatch={dispatch} />
        </div>
      </section>

      {leaving && (
        <NextHost
          people={others}
          onClose={() => setLeaving(false)}
          onLeave={next => {
            toast(`${next.name} is now the host`, { text: `You left ${lobby.name}.` })
            leaveTo('play')()
          }}
        />
      )}
      {removed && (
        <Ask title="The host removed you" go="Find another game" onGo={() => visit('browse', { replace: true })} onClose={backTo('play')}>
          You’re no longer in {lobby.name}. Plenty of other games are waiting.
        </Ask>
      )}
    </>
  )
}

type Hosted = Part & { onHost: (id: string, name: string) => void }

function Players({ lobby, dispatch, onHost, hovered, onHover }: Hosted & { hovered?: string; onHover: (slot?: string) => void }) {
  const list = useRef<HTMLDivElement>(null)
  const pointed = useRef(false)

  useEffect(() => {
    if (hovered && !pointed.current) list.current?.querySelector(`[data-slot="${hovered}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [hovered])

  return (
    <>
      <div className={cx(s.row, s.titles)}>
        <span>Player</span>
        <span>Team</span>
        <span>Faction</span>
        <span>Colour</span>
        <span>Level</span>
        {!lobby.offline && <span>Ready</span>}
      </div>
      <div ref={list} className={s.seats} onPointerEnter={() => (pointed.current = true)} onPointerLeave={() => (pointed.current = false)}>
        <Scroll>
          {lobby.slots.map(slot => (
            <div
              key={slot.id}
              data-slot={slot.id}
              className={cx(s.row, slot.occupant?.id === me.id && s.mine, hovered === slot.id && s.lit)}
              onPointerEnter={() => onHover(slot.id)}
              onPointerLeave={() => onHover()}
            >
              <Seat lobby={lobby} slot={slot} dispatch={dispatch} onHost={onHost} />
            </div>
          ))}
          {!lobby.offline && <Watching lobby={lobby} dispatch={dispatch} onHost={onHost} />}
        </Scroll>
      </div>
    </>
  )
}

function Watching({ lobby, dispatch, onHost }: Hosted) {
  const manages = isHost(lobby) && !lobby.starting
  return (
    <div className={s.watching}>
      <Eye size={28} aria-hidden /> Watching
      {lobby.watching.length
        ? lobby.watching.map(w =>
            w.id === me.id ? (
              <span key={w.id}>{w.name}</span>
            ) : (
              <Player key={w.id} name={w.name} onHost={manages ? () => onHost(w.id, w.name) : undefined} onRemove={manages ? () => dispatch({ type: 'leave', id: w.id }) : undefined}>
                {w.name}
              </Player>
            ),
          )
        : <span>Nobody</span>}
      {seated(lobby) && !lobby.starting && (
        <button type="button" className={s.watch} onClick={() => dispatch({ type: 'watch', me })}>
          Watch instead
        </button>
      )}
    </div>
  )
}

function Seat({ lobby, slot, dispatch, onHost }: Hosted & { slot: Slot }) {
  const o = slot.occupant
  if (!o)
    return (
      <>
        <span className={s.empty}>
          <Plus size={26} aria-hidden /> Open
        </span>
        <span className={s.team}>{slot.team || '–'}</span>
        <span className={s.fill}>
          {isHost(lobby) && (
            <button type="button" disabled={lobby.starting} onClick={() => dispatch({ type: 'addAi', slot: slot.id })}>
              Add AI
            </button>
          )}
          <button type="button" disabled={lobby.starting} onClick={() => dispatch({ type: 'take', slot: slot.id, me: seat(lobby) })}>
            {seated(lobby) ? 'Move here' : 'Play here'}
          </button>
        </span>
      </>
    )

  const mine = o.id === me.id
  const host = isHost(lobby)
  const manages = host && !mine && !lobby.starting
  const editable = !lobby.starting && (mine ? host || !o.ready : host && !!o.ai)
  const update = (patch: Partial<Occupant>) => dispatch({ type: 'update', slot: slot.id, patch })
  const taken = occupants(lobby).map(x => x.colour)
  const free = lobby.slots.filter(x => !x.occupant && x.team !== slot.team)
  const teams = [...new Set(free.map(x => x.team))]
  const who = (
    <>
      {o.ai ? <Bot size={36} aria-hidden /> : <Avatar name={o.name} src={o.avatar} size={40} />}
      <b>{o.name}</b>
      {lobby.host === o.id && !lobby.offline ? <small>Host</small> : mine && <small>You</small>}
    </>
  )

  return (
    <>
      {mine ? (
        <span className={s.who}>{who}</span>
      ) : (
        <Player
          name={o.name}
          ai={!!o.ai}
          onHost={manages && !o.ai && !lobby.offline ? () => onHost(o.id, o.name) : undefined}
          onRemove={manages ? () => dispatch({ type: 'remove', slot: slot.id }) : undefined}
        >
          <span className={s.who}>{who}</span>
        </Player>
      )}
      <Drop label="Team" value={slot.team || '–'} disabled={!editable || !teams.length}>
        {teams.map(t => (
          <button key={t} type="button" onClick={() => dispatch({ type: 'take', slot: free.find(x => x.team === t)!.id, me: o })}>
            Team {t}
          </button>
        ))}
      </Drop>
      <Drop label="Faction" disabled={!editable} value={<Side id={o.faction} />}>
        {factions.map(f => (
          <button key={f.id} type="button" onClick={() => update({ faction: f.id })}>
            <Side id={f.id} />
          </button>
        ))}
      </Drop>
      <Drop label="Colour" disabled={!editable} value={<i className={s.swatch} style={{ background: colourHex(o.colour) }} />}>
        <Swatches value={colourHex(o.colour)} without={taken} onPick={c => update({ colour: c.id })} />
      </Drop>
      {o.ai ? (
        <Drop label="AI level" disabled={!editable} value={difficulties.find(d => d.id === o.ai)!.name}>
          {difficulties.map(d => (
            <button key={d.id} type="button" onClick={() => update({ ai: d.id })}>
              {d.name}
            </button>
          ))}
        </Drop>
      ) : (
        <span />
      )}
      <span className={cx(s.ready, o.ready && s.yes)}>{!lobby.offline && !(mine && host) && (o.ready ? <Check size={28} aria-label="Ready" /> : <Ellipsis size={28} aria-label="Not ready" />)}</span>
    </>
  )
}

function Side({ id }: { id: Occupant['faction'] }) {
  return (
    <>
      <FactionEmblem faction={id} size={28} /> {factions.find(f => f.id === id)!.name}
    </>
  )
}

function Rules({ lobby, dispatch }: Part) {
  const mode = modeById(lobby.mode)
  useWorkshop()
  const pool: GameMap[] = [...maps.filter(mode.maps), ...communityMaps.filter(m => mode.maps(m) && isAdded(m.id))]
  const map = mapById(lobby.map)
  const pickMode = (id: ModeId) => {
    const next = modeById(id)
    dispatch({ type: 'mode', mode: id, map: next.maps(map) ? map.id : maps.find(next.maps)!.id })
  }
  return (
    <div className={s.rules}>
      <Scroll className={s.maps}>
        {pool.map(m => (
          <button key={m.id} type="button" className={cx(m.id === lobby.map && s.picked)} onClick={() => dispatch({ type: 'map', map: m.id })}>
            <img src={m.image} alt="" />
            {m.name} {m.author && <small>by {m.author}</small>}
          </button>
        ))}
      </Scroll>
      <Scroll className={s.options}>
        <h2>Mode</h2>
        <div>
          <Drop label="Mode" value={mode.name}>
            {modes.map(m => (
              <button key={m.id} type="button" onClick={() => pickMode(m.id)}>
                {m.name}
              </button>
            ))}
          </Drop>
          <p className={s.summary}>{mode.summary}</p>
        </div>
        {mode.teams && (
          <>
            <h2>Teams</h2>
            <Choice options={map.setups.map(id => ({ id, label: id === 'FFA' ? 'Alone' : id }))} value={lobby.setup} onChange={setup => dispatch({ type: 'setup', setup })} />
          </>
        )}
        {!lobby.offline && (
          <>
            <h2>Who can join</h2>
            <Choice options={access.map(a => ({ id: a.id, label: a.name }))} value={lobby.access} onChange={a => dispatch({ type: 'access', access: a as Access })} />
          </>
        )}
        <RuleList rules={mode.rules} lobby={lobby} dispatch={dispatch} />
      </Scroll>
    </div>
  )
}

const details = (lobby: Game) => [
  ...modeById(lobby.mode).rules.map(r => [r.label, r.options.find(o => o.value === lobby.rules[r.id])!.label]),
  ...(lobby.offline ? [] : [['Who can join', access.find(a => a.id === lobby.access)!.name]]),
]

/** Fills the room under the map on tall screens; what doesn't fit whole stays out. */
function Glance({ lobby }: { lobby: Game }) {
  return (
    <div className={s.glance}>
      <p>{modeById(lobby.mode).summary}</p>
      {details(lobby).map(([label, value]) => (
        <p key={label}>
          {label} <b>{value}</b>
        </p>
      ))}
    </div>
  )
}

function TheirRules({ lobby }: { lobby: Game }) {
  const mode = modeById(lobby.mode)
  const facts = [['Mode', mode.name, mode.summary], ['Map', mapById(lobby.map).name], ['Teams', teamsLabel(lobby)], ...details(lobby)]
  return (
    <Scroll>
      {facts.map(([label, value, note]) => (
        <div key={label} className={s.fact}>
          <span>{label}</span>
          <b>{value}</b>
          <small>{note}</small>
        </div>
      ))}
    </Scroll>
  )
}

function RuleList({ rules, lobby, dispatch }: Part & { rules: Rule[] }) {
  return rules.map(rule => {
    const value = lobby.rules[rule.id]
    const set = (v: string) => dispatch({ type: 'rule', id: rule.id, value: v })
    return (
      <div key={rule.id}>
        <h2>{rule.label}</h2>
        {rule.options.length > 3 ? (
          <Drop label={rule.label} value={rule.options.find(o => o.value === value)!.label}>
            {rule.options.map(o => (
              <button key={o.value} type="button" onClick={() => set(o.value)}>
                {o.label}
              </button>
            ))}
          </Drop>
        ) : (
          <Choice options={rule.options.map(o => ({ id: o.value, label: o.label }))} value={value} onChange={set} />
        )}
      </div>
    )
  })
}

const about = { playing: 'In a game', online: 'In the menu', away: 'Away', offline: '' }

function Friends({ lobby }: { lobby: Game }) {
  const [invited, setInvited] = useState<string[]>([])
  return (
    <section className={s.friends}>
      <h3>Friends</h3>
      <Scroll>
        {friends
          .filter(f => f.presence !== 'offline')
          .map(f => {
            const here = occupants(lobby).some(o => o.name === f.name)
            return (
              <div key={f.id} className={s.friend}>
                <Avatar name={f.name} src={f.avatar} size={44} />
                <span>
                  {f.name} <small>{here ? 'In this game' : about[f.presence]}</small>
                </span>
                {!here && (
                  <button type="button" disabled={invited.includes(f.id)} onClick={() => setInvited(i => [...i, f.id])}>
                    {invited.includes(f.id) ? 'Invited' : 'Invite'}
                  </button>
                )}
              </div>
            )
          })}
      </Scroll>
    </section>
  )
}

function Start({ arg, lobby, dispatch }: Part & { arg: string }) {
  const left = useCountdown(lobby.starting)
  const { text, canStart } = status(lobby)
  const slot = seated(lobby)
  const host = isHost(lobby)
  const go = useEffectEvent(() => {
    startLobby(`lobby-${arg}`, lobby)
    visit(`loading/lobby-${arg}`, { replace: true })
  })
  useEffect(() => {
    if (lobby.starting && left === 0) go()
  }, [lobby.starting, left])

  const stop = () => {
    dispatch({ type: 'start', starting: false })
    if (!host && slot) dispatch({ type: 'update', slot: slot.id, patch: { ready: false } })
  }
  if (lobby.starting) return <Act label={`Starting in ${left}`} note="Press to stop" onClick={stop} />
  if (host) return <Act label="Start game" note={slot || !lobby.offline ? text : 'Pick a place first'} disabled={!canStart || (lobby.offline && !slot)} onClick={() => dispatch({ type: 'start', starting: true })} />
  if (!slot) return <Act label="Watching" note="Pick an open place to play" disabled onClick={() => {}} />
  const ready = slot.occupant!.ready
  const set = (to: boolean) => dispatch({ type: 'update', slot: slot.id, patch: { ready: to } })
  return ready ? (
    <>
      <Act label="You’re ready" note={canStart ? 'The host is about to start' : text} disabled onClick={() => {}} />
      <Plain label="Not ready" onClick={() => set(false)} />
    </>
  ) : (
    <Act label="Ready" note={lobby.removesYou ? 'Tell the host you are set' : text} onClick={() => set(true)} />
  )
}
