import { ArrowLeft, Bot, Check, Ellipsis, Plus, Send, X } from 'lucide-react'
import { useEffect, useEffectEvent, useReducer, useRef, useState } from 'react'
import { Avatar } from '../../../components/ui/Avatar'
import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { access, colourHex, colours, difficulties, factions, mapById, maps, modeById, modes, type Access, type ModeId, type Rule } from '../../../data/game'
import { hostLobby, me } from '../../../data/lobbies'
import { friends } from '../../../data/mock'
import { startLobby } from '../../../data/session'
import { cx } from '../../../lib/cx'
import { occupants, reduce, type Action, type Lobby, type Occupant, type Slot } from '../../lobby/model'
import { status } from '../../lobby/status'
import { useCountdown } from '../../lobby/useCountdown'
import { Choice, Drop } from '../kit'
import { open } from '../open'
import { Swap } from '../Swap'
import { Tabs } from '../Tabs'
import kit from '../kit.module.css'
import s from './Host.module.css'

const order = ['rules', 'players'] as const
const LOBBY = 'host-annihilation'

const guests: (Occupant | undefined)[] = [
  { id: 'alyx', name: 'Alyx', faction: 'rebels', colour: 'gold', ready: true },
  { id: 'eli', name: 'Eli', faction: 'rebels', colour: 'green', ready: true },
  undefined,
  { id: 'breen', name: 'Breen', faction: 'combine', colour: 'blue', ready: true },
  { id: 'ai1', name: 'AI', ai: 'normal', faction: 'combine', colour: 'purple', ready: true },
  { id: 'ai2', name: 'AI', ai: 'hard', faction: 'combine', colour: 'sky', ready: true },
]

function seatGuests(): Lobby {
  const lobby = hostLobby(`${LOBBY}@hlw_abandoned`)
  return { ...lobby, slots: lobby.slots.map((slot, i) => ({ ...slot, occupant: i === 0 ? slot.occupant : guests[i - 1] })) }
}

const teamsLabel = ({ mode, setup, slots }: Lobby) => (!modeById(mode).teams ? `${slots.length} players together` : setup === 'FFA' ? 'Everyone alone' : setup)

type Part = { lobby: Lobby; dispatch: (a: Action) => void }

export function Host() {
  const [lobby, dispatch] = useReducer(reduce, null, seatGuests)
  const [tab, setTab] = useState<(typeof order)[number]>('players')
  const [hovered, setHovered] = useState<string>()
  const map = mapById(lobby.map)
  const mode = modeById(lobby.mode)

  useEffect(() => {
    const waiting = lobby.slots.find(x => x.occupant && x.occupant.id !== me.id && !x.occupant.ready)
    if (!waiting) return
    const id = setTimeout(() => dispatch({ type: 'update', slot: waiting.id, patch: { ready: true } }), 900)
    return () => clearTimeout(id)
  }, [lobby.slots])

  return (
    <>
      <header className={s.head}>
        <button type="button" className={s.back} aria-label="Back" onClick={open('looks/2')}>
          <ArrowLeft size={30} />
        </button>
        <h1>{lobby.name}</h1>
      </header>

      <section className={s.setup}>
        <Tabs
          className={s.tabs}
          value={tab}
          onChange={setTab}
          tabs={[
            { id: 'rules', label: 'Rules' },
            { id: 'players', label: <>Players <small>{occupants(lobby).length} of {lobby.slots.length}</small></> },
          ]}
        />
        <Swap id={tab} order={order} className={s.body}>
          {shown => (shown === 'players' ? <Players lobby={lobby} dispatch={dispatch} hovered={hovered} onHover={setHovered} /> : <Rules lobby={lobby} dispatch={dispatch} />)}
        </Swap>
      </section>

      <Chat />
      <Friends />

      <section className={s.map}>
        <div className={s.ground}>
          <img src={map.image} alt={`${map.name} from above`} />
          {lobby.slots.map(slot => {
            const o = slot.occupant
            return (
              <button
                key={slot.id}
                type="button"
                className={cx(s.spot, !o && s.free, hovered === slot.id && s.lit)}
                style={{ left: `${map.spots[slot.spot].x * 100}%`, top: `${map.spots[slot.spot].y * 100}%`, background: o && colourHex(o.colour) }}
                title={o ? o.name : 'Start here'}
                onPointerEnter={() => setHovered(slot.id)}
                onPointerLeave={() => setHovered(undefined)}
                onClick={() => !o && dispatch({ type: 'take', slot: slot.id, me: seat(lobby) })}
              >
                {o?.name[0]}
              </button>
            )
          })}
        </div>
        <div className={s.about}>
          <h2>{map.name}</h2>
          <p>
            <b>{mode.name}</b> {teamsLabel(lobby)}
          </p>
        </div>
        <Start lobby={lobby} dispatch={dispatch} />
      </section>
    </>
  )
}

const seat = (lobby: Lobby) => occupants(lobby).find(o => o.id === me.id)!

function Players({ lobby, dispatch, hovered, onHover }: Part & { hovered?: string; onHover: (slot?: string) => void }) {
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
        <span>Ready</span>
      </div>
      <div ref={list} className={cx(kit.scroll, s.seats)} onPointerEnter={() => (pointed.current = true)} onPointerLeave={() => (pointed.current = false)}>
        {lobby.slots.map(slot => (
          <div
            key={slot.id}
            data-slot={slot.id}
            className={cx(s.row, slot.occupant?.id === me.id && s.mine, hovered === slot.id && s.lit)}
            onPointerEnter={() => onHover(slot.id)}
            onPointerLeave={() => onHover()}
          >
            <Seat lobby={lobby} slot={slot} dispatch={dispatch} />
          </div>
        ))}
      </div>
    </>
  )
}

function Seat({ lobby, slot, dispatch }: Part & { slot: Slot }) {
  const o = slot.occupant
  if (!o)
    return (
      <>
        <span className={s.empty}>
          <Plus size={26} aria-hidden /> Open
        </span>
        <span className={s.team}>{slot.team || '–'}</span>
        <span className={s.fill}>
          <button type="button" onClick={() => dispatch({ type: 'addAi', slot: slot.id })}>
            Add AI
          </button>
          <button type="button" onClick={() => dispatch({ type: 'take', slot: slot.id, me: seat(lobby) })}>
            Move here
          </button>
        </span>
      </>
    )

  const mine = o.id === me.id
  const editable = mine || !!o.ai
  const update = (patch: Partial<Occupant>) => dispatch({ type: 'update', slot: slot.id, patch })
  const taken = occupants(lobby).map(x => x.colour)
  const free = lobby.slots.filter(x => !x.occupant && x.team !== slot.team)
  const teams = [...new Set(free.map(x => x.team))]

  return (
    <>
      <span className={s.who}>
        {o.ai ? <Bot size={36} aria-hidden /> : <Avatar name={o.name} src={o.avatar} size={40} />}
        <b>{o.name}</b>
        {mine && <small>Host</small>}
      </span>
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
        <div className={s.swatches}>
          {colours
            .filter(c => !taken.includes(c.id) || c.id === o.colour)
            .map(c => (
              <button key={c.id} type="button" title={c.name} style={{ background: c.hex }} onClick={() => update({ colour: c.id })} />
            ))}
        </div>
      </Drop>
      {o.ai ? (
        <Drop label="AI level" value={difficulties.find(d => d.id === o.ai)!.name}>
          {difficulties.map(d => (
            <button key={d.id} type="button" onClick={() => update({ ai: d.id })}>
              {d.name}
            </button>
          ))}
        </Drop>
      ) : (
        <span />
      )}
      <span className={cx(s.ready, o.ready && s.yes)}>{!mine && (o.ready ? <Check size={28} aria-label="Ready" /> : <Ellipsis size={28} aria-label="Not ready" />)}</span>
      {mine ? (
        <span />
      ) : (
        <button type="button" className={s.remove} aria-label={`Remove ${o.name}`} title={`Remove ${o.name}`} onClick={() => dispatch({ type: 'remove', slot: slot.id })}>
          <X size={26} />
        </button>
      )}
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
  const pool = maps.filter(mode.maps)
  const map = mapById(lobby.map)
  const pickMode = (id: ModeId) => {
    const next = modeById(id)
    dispatch({ type: 'mode', mode: id, map: next.maps(map) ? map.id : maps.find(next.maps)!.id })
  }
  return (
    <div className={s.rules}>
      <div className={cx(kit.scroll, s.maps)}>
        {pool.map(m => (
          <button key={m.id} type="button" className={cx(m.id === lobby.map && s.picked)} onClick={() => dispatch({ type: 'map', map: m.id })}>
            <img src={m.image} alt="" />
            {m.name}
          </button>
        ))}
      </div>
      <div className={cx(kit.scroll, s.options)}>
        <h2>Mode</h2>
        <Drop label="Mode" value={mode.name}>
          {modes.map(m => (
            <button key={m.id} type="button" onClick={() => pickMode(m.id)}>
              {m.name}
            </button>
          ))}
        </Drop>
        {mode.teams && (
          <>
            <h2>Teams</h2>
            <Choice options={map.setups.map(id => ({ id, label: id === 'FFA' ? 'Alone' : id }))} value={lobby.setup} onChange={setup => dispatch({ type: 'setup', setup })} />
          </>
        )}
        <h2>Who can join</h2>
        <Choice options={access.map(a => ({ id: a.id, label: a.name }))} value={lobby.access} onChange={a => dispatch({ type: 'access', access: a as Access })} />
        <RuleList rules={mode.rules} lobby={lobby} dispatch={dispatch} />
      </div>
    </div>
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

function Chat() {
  const [lines, setLines] = useState([
    { who: 'Eli', text: 'good game everyone' },
    { who: 'Breen', text: 'rematch?' },
    { who: 'Alyx', text: "one more, I'm in" },
    { who: 'Eli', text: 'can we do Abandoned this time' },
    { who: 'Breen', text: 'fine, but I keep the AIs' },
    { who: 'Alyx', text: "they won't help you" },
    { who: 'Eli', text: 'ready when you are, Gordon' },
  ])
  const say = (form: FormData) => {
    const text = String(form.get('text')).trim()
    if (text) setLines(l => [...l, { who: me.name, text }])
  }
  return (
    <section className={s.chat}>
      <h3>Chat</h3>
      <div className={cx(kit.scroll, s.lines)}>
        {lines.toReversed().map((l, i) => (
          <p key={lines.length - i}>
            <b className={cx(l.who === me.name && s.self)}>{l.who}</b> {l.text}
          </p>
        ))}
      </div>
      <form className={s.say} action={say}>
        <input name="text" placeholder="Message everyone" autoComplete="off" />
        <button type="submit" aria-label="Send">
          <Send size={24} />
        </button>
      </form>
    </section>
  )
}

const about = { playing: 'In a game', online: 'In the menu', away: 'Away', offline: '' }

function Friends() {
  const [invited, setInvited] = useState<string[]>([])
  return (
    <section className={s.friends}>
      <h3>Friends</h3>
      <div className={kit.scroll}>
        {friends
          .filter(f => f.presence !== 'offline')
          .map(f => {
            const here = guests.some(g => g?.name === f.name)
            return (
              <div key={f.id} className={s.friend}>
                <Avatar name={f.name} src={f.avatar} size={44} />
                <span>
                  {f.name} <small>{here ? 'In your game' : about[f.presence]}</small>
                </span>
                {!here && (
                  <button type="button" disabled={invited.includes(f.id)} onClick={() => setInvited(i => [...i, f.id])}>
                    {invited.includes(f.id) ? 'Invited' : 'Invite'}
                  </button>
                )}
              </div>
            )
          })}
      </div>
    </section>
  )
}

function Start({ lobby, dispatch }: Part) {
  const left = useCountdown(lobby.starting)
  const { text, canStart } = status(lobby)
  const go = useEffectEvent(() => {
    startLobby(`lobby-${LOBBY}`, lobby)
    location.hash = `/loading/lobby-${LOBBY}`
  })
  useEffect(() => {
    if (lobby.starting && left === 0) go()
  }, [lobby.starting, left])
  return (
    <button type="button" className={s.start} disabled={!canStart && !lobby.starting} onClick={() => dispatch({ type: 'start', starting: !lobby.starting })}>
      {lobby.starting ? `Starting in ${left}` : 'Start game'} <small>{lobby.starting ? 'Press to stop' : text}</small>
    </button>
  )
}
