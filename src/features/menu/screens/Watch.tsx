import { Eye, ThumbsUp } from 'lucide-react'
import { Fragment, useReducer, useState } from 'react'
import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { colourHex, mapById, modeById, type ModeId } from '../../../data/game'
import { friendNames } from '../../../data/lobbies'
import type { Match, MatchPlayer } from '../../../data/matches'
import { likesOf, lobbyOf, outcome, recordings, sidesOf } from '../../../data/recordings'
import { when } from '../../../data/saves'
import { cx } from '../../../lib/cx'
import { Act, Plain, Search } from '../controls'
import { Ground } from '../Ground'
import { Drop, Scroll } from '../kit'
import { ModeFilter } from '../ModeFilter'
import { visit } from '../open'
import { ProfileLink } from '../ProfileLink'
import { Tabs } from '../Tabs'
import { teamsLabel } from '../teams'
import p from '../panes.module.css'
import s from './Watch.module.css'

type List = keyof typeof recordings

const orders = {
  friends: { label: 'Friends first', by: (m: Match) => Number(m.players.some(x => friendNames.has(x.name))) },
  newest: { label: 'Newest', by: () => 0 },
  liked: { label: 'Most liked', by: likesOf },
}
type Order = keyof typeof orders
const ordersIn: Record<List, Order[]> = { everyone: ['friends', 'newest', 'liked'], yours: ['newest', 'liked'] }

const revealed = new Set<string>()
const liked = new Set<string>()
const likes = (m: Match) => likesOf(m) + Number(liked.has(m.id))
const rank = (x: MatchPlayer) => (x.me ? 2 : Number(friendNames.has(x.name)))
const watch = (m: Match) => visit(`loading/watch-${m.id}`)

export function Watch({ arg }: { arg: string }) {
  const [first, id] = arg.split('/')
  const list: List = first === 'yours' ? 'yours' : 'everyone'
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState<ModeId>()
  const [order, setOrder] = useState<Order>('friends')
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  const sort = ordersIn[list].includes(order) ? order : 'newest'
  const all = recordings[list]()
  const found = all
    .filter(m => !mode || m.mode === mode)
    .filter(m => [mapById(m.map).name, ...m.players.map(x => x.name)].join(' ').toLowerCase().includes(query.toLowerCase()))
    .toSorted((a, b) => orders[sort].by(b) - orders[sort].by(a) || b.date.localeCompare(a.date))
  const chosen = found.find(m => m.id === id) ?? found[0]
  const reveal = (m: Match) => {
    revealed.add(m.id)
    redraw()
  }
  const like = (m: Match) => {
    if (!liked.delete(m.id)) liked.add(m.id)
    redraw()
  }

  return (
    <>
      <header className={s.head}>
        <Tabs
          value={list}
          onChange={to => visit(`watch/${to}`, { replace: true })}
          tabs={[
            { id: 'everyone', label: 'Everyone' },
            { id: 'yours', label: 'Yours' },
          ]}
        />
        <div>
          <div className={s.order}>
            <Drop label="Order" value={orders[sort].label}>
              {ordersIn[list].map(o => (
                <button key={o} type="button" onClick={() => setOrder(o)}>
                  {orders[o].label}
                </button>
              ))}
            </Drop>
          </div>
          <ModeFilter value={mode} onChange={setMode} />
          <Search value={query} hint="Player or map" onChange={setQuery} />
        </div>
      </header>

      <section className={p.main}>
        <div className={cx(p.titles, s.cols)}>
          <span>Match</span>
          <span>Mode</span>
          <span>Likes</span>
          <span>Result</span>
        </div>
        {found.length ? (
          <Scroll key={list}>
            {found.map(m => (
              <div key={m.id} className={s.entry}>
                <button
                  type="button"
                  className={cx(p.row, s.cols, m === chosen && p.picked)}
                  onClick={() => visit(`watch/${list}/${m.id}`, { replace: true })}
                  onDoubleClick={() => watch(m)}
                >
                  <span className={s.match}>
                    <img src={mapById(m.map).image} alt="" />
                    <span>
                      <Fixture match={m} /> <small>
                        {mapById(m.map).name} · {when(m.date)}
                      </small>
                    </span>
                  </span>
                  <span>
                    {modeById(m.mode).name}{' '}
                    <small>
                      {m.setup === 'FFA' ? 'Together' : m.setup} · {m.minutes} min
                    </small>
                  </span>
                  <span />
                  {revealed.has(m.id) && <b>{outcome(m)}</b>}
                </button>
                <button type="button" className={cx(s.like, liked.has(m.id) && s.liked)} aria-pressed={liked.has(m.id)} title="Like" onClick={() => like(m)}>
                  <ThumbsUp size={22} aria-hidden /> {likes(m)}
                </button>
                {!revealed.has(m.id) && (
                  <button type="button" className={s.reveal} onClick={() => reveal(m)}>
                    <Eye size={22} aria-hidden /> Reveal
                  </button>
                )}
              </div>
            ))}
          </Scroll>
        ) : (
          <div className={p.empty}>
            <h2>{all.length ? 'No matches found' : 'Nothing to watch yet'}</h2>
            {all.length ? 'Try another player, map or mode.' : 'Play with other people and the match shows up here.'}
            {all.length > 0 && <Plain label="Show all matches" onClick={() => (setQuery(''), setMode(undefined))} />}
          </div>
        )}
      </section>

      {chosen && <Chosen key={chosen.id} match={chosen} shown={revealed.has(chosen.id)} />}
    </>
  )
}

/** Who plays whom, like on a match poster. */
function Fixture({ match }: { match: Match }) {
  const sides = sidesOf(match)
  const short = sides.length > 2 ? 1 : 2
  return (
    <span className={s.fixture}>
      {sides.map((side, i) => {
        const names = side.toSorted((a, b) => rank(b) - rank(a)).slice(0, side.length > short && sides.length > 1 ? 1 : 3)
        return (
          <Fragment key={i}>
            {i > 0 && <i> vs </i>}
            {names.map((x, k) => (
              <Fragment key={x.name}>
                {k > 0 && ', '}
                <span className={cx(friendNames.has(x.name) && s.friend)}>{x.me ? 'You' : x.name}</span>
              </Fragment>
            ))}
            {side.length > names.length && ` +${side.length - names.length}`}
          </Fragment>
        )
      })}
    </span>
  )
}

function Chosen({ match, shown }: { match: Match; shown: boolean }) {
  const [lobby] = useState(() => lobbyOf(match))
  const [hovered, setHovered] = useState<string>()
  const teams = [...new Set(lobby.slots.map(x => x.team))].sort()
  const titled = teams.length > 1 && lobby.slots.length > teams.length
  const won = new Set(match.players.filter(x => x.won).map(x => x.name))
  return (
    <aside className={p.side}>
      <div className={s.top}>
        <Ground lobby={lobby} size={396} hovered={hovered} onHover={setHovered} />
        <ul>
          {teams.map(t => (
            <Fragment key={t}>
              {titled && (
                <li className={s.team}>
                  Team {t} {shown && lobby.slots.some(x => x.team === t && won.has(x.occupant!.name)) && <b>Won</b>}
                </li>
              )}
              {lobby.slots
                .filter(x => x.team === t)
                .map(({ id, occupant: o }) => (
                  <li key={id} className={cx(hovered === id && s.lit)} onPointerEnter={() => setHovered(id)} onPointerLeave={() => setHovered(undefined)}>
                    <u style={{ background: colourHex(o!.colour) }} /> {o!.ai ? <span>{o!.name}</span> : <ProfileLink name={o!.name} className={cx(friendNames.has(o!.name) && s.friend)} />}
                    {shown && !titled && teams.length > 1 && won.has(o!.name) && <b>Won</b>}
                    <FactionEmblem faction={o!.faction} size={24} />
                  </li>
                ))}
            </Fragment>
          ))}
        </ul>
      </div>
      <div className={p.about}>
        <h2>{mapById(match.map).name}</h2>
        <p>
          <b>{modeById(match.mode).name}</b> · {teamsLabel(lobby)}
        </p>
        <p>
          {match.minutes} minutes · {when(match.date)}
        </p>
      </div>
      <div className={p.foot}>
        <Act label="Watch" note="From the start" onClick={() => watch(match)} />
      </div>
    </aside>
  )
}
