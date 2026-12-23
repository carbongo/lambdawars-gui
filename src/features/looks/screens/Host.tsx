import { ArrowLeft, Bot, Check, Ellipsis, Plus, Send, X } from 'lucide-react'
import { useEffect, useEffectEvent, useReducer, useState } from 'react'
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
import { Choice, Drop, Nav, Scene } from '../kit'
import { open } from '../open'
import s from './Host.module.css'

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
  const [tab, setTab] = useState<'players' | 'rules'>('players')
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
    <Scene>
      <Nav />
      <header className={s.head}>
        <button type="button" className={s.back} aria-label="Back" onClick={open('looks/2')}>
          <ArrowLeft size={30} />
        </button>
        <h1>{lobby.name}</h1>
      </header>

      <section className={s.setup}>
        <nav className={s.tabs}>
          <button type="button" className={cx(tab === 'players' && s.on)} onClick={() => setTab('players')}>
            Players <small>{occupants(lobby).length} of {lobby.slots.length}</small>
          </button>
          <button type="button" className={cx(tab === 'rules' && s.on)} onClick={() => setTab('rules')}>
            Rules
          </button>
        </nav>
        {tab === 'players' ? <Players lobby={lobby} dispatch={dispatch} hovered={hovered} onHover={setHovered} /> : <Rules lobby={lobby} dispatch={dispatch} />}
      </section>

      <Talk />
      <Start lobby={lobby} dispatch={dispatch} />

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
        <h2>{map.name}</h2>
        <p>
          <b>{mode.name}</b> {teamsLabel(lobby)}
        </p>
        <p>{mode.summary}</p>
      </section>
    </Scene>
  )
}

const seat = (lobby: Lobby) => occupants(lobby).find(o => o.id === me.id)!

function Players({ lobby, dispatch, hovered, onHover }: Part & { hovered?: string; onHover: (slot?: string) => void }) {
  return (
    <div className={s.table}>
      <div className={cx(s.row, s.titles)}>
        <span>Player</span>
        <span>Team</span>
        <span>Faction</span>
        <span>Colour</span>
        <span>Level</span>
        <span>Ready</span>
      </div>
      {lobby.slots.map(slot => (
        <div
          key={slot.id}
          className={cx(s.row, slot.occupant?.id === me.id && s.mine, hovered === slot.id && s.lit)}
          onPointerEnter={() => onHover(slot.id)}
          onPointerLeave={() => onHover()}
        >
          <Seat lobby={lobby} slot={slot} dispatch={dispatch} />
        </div>
      ))}
    </div>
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
  const [more, setMore] = useState(false)
  const extra = mode.rules.filter(r => r.more)
  const pickMode = (id: ModeId) => {
    setMore(false)
    const next = modeById(id)
    dispatch({ type: 'mode', mode: id, map: next.maps(map) ? map.id : maps.find(next.maps)!.id })
  }
  return (
    <div className={s.rules}>
      {more ? (
        <div className={s.extra}>
          <RuleList rules={extra} lobby={lobby} dispatch={dispatch} />
        </div>
      ) : (
        <div className={s.maps}>
          {pool.map(m => (
            <button key={m.id} type="button" className={cx(m.id === lobby.map && s.picked)} onClick={() => dispatch({ type: 'map', map: m.id })}>
              <img src={m.image} alt="" />
              {m.name}
            </button>
          ))}
        </div>
      )}
      <div className={s.options}>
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
        <RuleList rules={mode.rules.filter(r => !r.more)} lobby={lobby} dispatch={dispatch} />
        <h2>Who can join</h2>
        <Choice options={access.map(a => ({ id: a.id, label: a.name }))} value={lobby.access} onChange={a => dispatch({ type: 'access', access: a as Access })} />
        {extra.length > 0 && (
          <button type="button" className={s.more} onClick={() => setMore(!more)}>
            {more ? 'Back to maps' : 'More rules'}
          </button>
        )}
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

function Talk() {
  const [tab, setTab] = useState<'chat' | 'friends'>('chat')
  const [lines, setLines] = useState([
    { who: 'Breen', text: 'rematch?' },
    { who: 'Alyx', text: "one more, I'm in" },
  ])
  const [invited, setInvited] = useState<string[]>([])
  const say = (form: FormData) => {
    const text = String(form.get('text')).trim()
    if (text) setLines(l => [...l, { who: me.name, text }])
  }
  return (
    <section className={s.talk}>
      <nav className={s.tabs}>
        <button type="button" className={cx(tab === 'chat' && s.on)} onClick={() => setTab('chat')}>
          Chat
        </button>
        <button type="button" className={cx(tab === 'friends' && s.on)} onClick={() => setTab('friends')}>
          Invite friends
        </button>
      </nav>
      {tab === 'chat' ? (
        <>
          <div className={s.lines}>
            {lines.toReversed().map((l, i) => (
              <p key={lines.length - i}>
                <b>{l.who}</b> {l.text}
              </p>
            ))}
          </div>
          <form className={s.say} action={say}>
            <input name="text" placeholder="Message everyone" autoComplete="off" />
            <button type="submit" aria-label="Send">
              <Send size={24} />
            </button>
          </form>
        </>
      ) : (
        <div className={s.friends}>
          {friends
            .filter(f => f.presence !== 'offline' && f.name !== 'Alyx')
            .map(f => (
              <button key={f.id} type="button" disabled={invited.includes(f.id)} onClick={() => setInvited(i => [...i, f.id])}>
                <Avatar name={f.name} size={32} /> {f.name} <small>{invited.includes(f.id) ? 'Invited' : 'Invite'}</small>
              </button>
            ))}
        </div>
      )}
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
    <section className={s.launch}>
      <p>{lobby.starting ? 'Press again to stop' : text}</p>
      <button type="button" disabled={!canStart && !lobby.starting} onClick={() => dispatch({ type: 'start', starting: !lobby.starting })}>
        {lobby.starting ? `Starting in ${left}` : 'Start game'}
      </button>
    </section>
  )
}
