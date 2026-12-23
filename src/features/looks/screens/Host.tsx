import { ArrowLeft, Bot, Check, ChevronLeft, ChevronRight, Ellipsis, Plus, Send, UserPlus, X } from 'lucide-react'
import { useReducer } from 'react'
import { Avatar } from '../../../components/ui/Avatar'
import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { access, colourHex, mapById, maps, modeById, type Access } from '../../../data/game'
import { hostLobby, me } from '../../../data/lobbies'
import { cx } from '../../../lib/cx'
import { occupants, reduce, type Lobby, type Occupant } from '../../lobby/model'
import { Choice, Nav, Scene } from '../kit'
import { open } from '../open'
import s from './Host.module.css'

const guests: Occupant[] = [
  { id: 'alyx', name: 'Alyx', faction: 'rebels', colour: 'darkred', ready: true },
  { id: 'breen', name: 'Breen', faction: 'combine', colour: 'blue', ready: true },
  { id: 'ai', name: 'AI', ai: 'normal', faction: 'combine', colour: 'purple', ready: true },
  { id: 'eli', name: 'Eli', faction: 'rebels', colour: 'green', ready: true },
]

function start(): Lobby {
  const lobby = hostLobby('host-annihilation@hlw_city16')
  return { ...lobby, slots: lobby.slots.map((slot, i) => ({ ...slot, occupant: i === 0 ? slot.occupant : guests[i - 1] })) }
}

const setupLabel = (id: string) => (id === 'FFA' ? 'All' : id)

export function Host() {
  const [lobby, dispatch] = useReducer(reduce, null, start)
  const map = mapById(lobby.map)
  const mode = modeById(lobby.mode)
  const people = occupants(lobby)
  const waiting = people.filter(o => o.id !== me.id && !o.ready)
  const teams = [...new Set(lobby.slots.map(x => x.team))]
  const pool = maps.filter(mode.maps)
  const step = (by: number) => dispatch({ type: 'map', map: pool[(pool.indexOf(map) + by + pool.length) % pool.length].id })

  return (
    <Scene dim>
      <Nav />
      <header className={s.head}>
        <button type="button" className={s.back} aria-label="Back" onClick={open('looks/2')}>
          <ArrowLeft size={30} />
        </button>
        <h1>{lobby.name}</h1>
        <p>{mode.name}</p>
      </header>

      <section className={s.players}>
        {teams.map(team => (
          <div key={team} className={s.team}>
            <h2>{team ? `Team ${team}` : 'Everyone for themselves'}</h2>
            {lobby.slots
              .filter(x => x.team === team)
              .map(({ id, occupant: o }) =>
                o ? (
                  <div key={id} className={s.row}>
                    <i style={{ background: colourHex(o.colour) }} />
                    {o.ai ? <Bot size={36} aria-hidden /> : <Avatar name={o.name} src={o.avatar} size={40} />}
                    <b>{o.name}</b>
                    {o.id === me.id && <small>Host</small>}
                    <FactionEmblem faction={o.faction} size={30} />
                    {o.id === me.id ? (
                      <span className={s.mark} />
                    ) : (
                      <button type="button" aria-label={`Remove ${o.name}`} className={cx(s.mark, o.ready && s.ready)} onClick={() => dispatch({ type: 'remove', slot: id })}>
                        {o.ready ? <Check size={24} className={s.state} /> : <Ellipsis size={24} className={s.state} />}
                        <X size={24} className={s.remove} />
                      </button>
                    )}
                  </div>
                ) : (
                  <div key={id} className={cx(s.row, s.empty)}>
                    <Plus size={24} aria-hidden /> <b>Open</b>
                    <button type="button" onClick={() => dispatch({ type: 'addAi', slot: id })}>
                      Add AI
                    </button>
                  </div>
                ),
              )}
          </div>
        ))}
        <div className={s.chat}>
          <p>
            <b>Breen</b> rematch?
          </p>
          <p>
            <b>Alyx</b> City 16 again? I'm in
          </p>
        </div>
        <label className={s.say}>
          <input placeholder="Message everyone" />
          <Send size={24} aria-hidden />
        </label>
      </section>

      <section className={s.map}>
        <img src={map.image} alt={`${map.name} from above`} />
        {map.spots.map((spot, i) => {
          const slot = lobby.slots.find(x => x.spot === i)
          if (!slot) return null
          const o = slot.occupant
          return (
            <span key={i} className={cx(s.spot, !o && s.free)} style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%`, background: o && colourHex(o.colour) }}>
              {o ? o.name[0] : ''}
            </span>
          )
        })}
      </section>

      <section className={s.rules}>
        <h2>Map</h2>
        <div className={s.picker}>
          <button type="button" aria-label="Previous map" onClick={() => step(-1)}>
            <ChevronLeft size={30} />
          </button>
          <b>{map.name}</b>
          <button type="button" aria-label="Next map" onClick={() => step(1)}>
            <ChevronRight size={30} />
          </button>
        </div>
        <h2>Teams</h2>
        <Choice options={map.setups.map(id => ({ id, label: setupLabel(id) }))} value={lobby.setup} onChange={setup => dispatch({ type: 'setup', setup })} />
        <h2>Supply crates</h2>
        <Choice options={mode.rules[0].options.map(o => ({ id: o.value, label: o.label }))} value={lobby.rules.crates} onChange={value => dispatch({ type: 'rule', id: 'crates', value })} />
        <h2>Who can join</h2>
        <Choice options={access.map(a => ({ id: a.id, label: a.name }))} value={lobby.access} onChange={a => dispatch({ type: 'access', access: a as Access })} />
        <button type="button" className={s.invite}>
          <UserPlus size={26} aria-hidden /> Invite friends
        </button>
        <p className={s.status}>{people.length < 2 ? 'Waiting for another player' : waiting.length ? `Waiting for ${waiting.map(o => o.name).join(', ')}` : 'Everyone is ready'}</p>
        <button type="button" className={s.start} disabled={people.length < 2 || waiting.length > 0}>
          Start game
        </button>
      </section>
    </Scene>
  )
}
