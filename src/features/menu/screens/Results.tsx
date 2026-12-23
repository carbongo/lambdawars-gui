import { Bot, Skull } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Avatar } from '../../../components/ui/Avatar'
import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { colourHex, mapById, modeById } from '../../../data/game'
import { bestOf, creditsOf, hasZones, matesOf, type Credit } from '../../../data/awards'
import { matchById, type Match, type MatchPlayer } from '../../../data/matches'
import { recordingById } from '../../../data/recordings'
import { when } from '../../../data/saves'
import { units } from '../../../data/units'
import { cx } from '../../../lib/cx'
import { Chart } from '../Chart'
import { Act, Plain } from '../controls'
import { Head } from '../Head'
import { Choice, Scroll } from '../kit'
import { backTo, open, visit } from '../open'
import { figure, scene } from '../pictures'
import { ProfileLink } from '../ProfileLink'
import { Swap } from '../Swap'
import { Tabs } from '../Tabs'
import p from '../panes.module.css'
import s from './Results.module.css'

const views = [
  { id: 'lineup', label: 'Line-up' },
  { id: 'players', label: 'Players' },
  { id: 'units', label: 'Units' },
  { id: 'time', label: 'Over time' },
] as const
type View = (typeof views)[number]['id']

const format = new Intl.NumberFormat('en').format
const called = (x: MatchPlayer) => (x.me ? 'You' : x.name)

export function Results({ arg }: { arg: string }) {
  const [id, who] = arg.split('/')
  const [match] = useState(() => (who ? recordingById(id) : matchById(id)))
  const [view, setView] = useState<View>('lineup')
  const leave = arg.startsWith('now') ? () => visit('play', { replace: true }) : backTo(who ? `profile/${who}` : 'profile')
  const seen = match.players.find(x => (who ? x.name === who : x.me)) ?? match.players[0]
  const verdict = who ? `${who} ${seen.won ? 'won' : 'lost'}` : seen.won ? 'Victory' : 'Defeat'
  const wide = view === 'lineup'
  const best = units.find(u => u.id === seen.built[0]?.unit)
  const setup = match.setup === 'FFA' ? (modeById(match.mode).teams ? 'Everyone alone' : 'Together') : match.setup

  return (
    <>
      <Head title={<h1 className={cx(s.verdict, seen.won && s.won)}>{verdict}</h1>} onBack={leave}>
        <p className={s.meta}>
          {modeById(match.mode).name} · {setup} · {mapById(match.map).name} · {match.minutes} min · {when(match.date)}
        </p>
      </Head>

      <section className={cx(p.main, wide && s.wide)}>
        <Tabs tabs={[...views]} value={view} onChange={setView} className={s.tabs} />
        <Swap id={view} rank={id => views.findIndex(v => v.id === id)} className={s.body}>
          {shown => {
            const Panel = panels[shown]
            return <Panel match={match} seen={seen} />
          }}
        </Swap>
      </section>

      <aside className={cx(p.side, s.side, wide && s.bare)}>
        {!wide && (
          <>
            <img src={scene(`side-${seen.faction}`)} alt="" className={s.scene} />
            {best && <img src={figure(best.id)} alt="" className={s.figure} />}
            <div className={s.about}>
              <small>{best ? `${called(seen)} made ${seen.built[0].count}` : who ? `${who}'s army` : 'Your army'}</small>
              <h2>{best?.name ?? (seen.faction === 'rebels' ? 'Rebels' : 'Combine')}</h2>
            </div>
          </>
        )}
        <div className={cx(p.foot, s.foot)}>
          <Plain label="Done" onClick={leave} />
          {who ? (
            <Act label="Watch" note="From the start" onClick={open(`loading/watch-${match.id}`)} />
          ) : (
            <Act label="Play again" note="Same mode, new game" onClick={open(`lobby/host-${match.mode}`)} />
          )}
        </div>
      </aside>
    </>
  )
}

function Who({ player: x, award }: { player: MatchPlayer; award?: string }) {
  return (
    <span className={s.who}>
      <i style={{ background: colourHex(x.colour) }} />
      {x.ai ? <Bot size={40} aria-hidden /> : <Avatar name={x.name} src={x.avatar} size={44} />}
      <span>
        {x.ai || x.me ? called(x) : <ProfileLink name={x.name} />} {award && <small>{award}</small>}
      </span>
      <FactionEmblem faction={x.faction} size={28} />
    </span>
  )
}

type Part = { match: Match; seen: MatchPlayer }

const lying = new Set(['manhack', 'rollermine', 'scanner', 'clawscanner', 'mortar-synth', 'crab-synth'])

/** Everyone is the unit they made most of those that stand up, no two alike. */
function stand(line: MatchPlayer[]) {
  const taken = new Set<string>()
  return new Map(
    line.map(x => {
      const unit = x.built.find(b => !taken.has(b.unit) && !lying.has(b.unit))?.unit ?? (x.faction === 'rebels' ? 'rebel' : 'combine')
      taken.add(unit)
      return [x, unit]
    }),
  )
}

/** The team, or everyone when each played alone, with the best in the middle. */
function LineUp({ match, seen }: Part) {
  const mates = matesOf(match, seen)
  const together = mates.length > 1
  const line = together ? mates : match.players
  const star = together ? bestOf(mates) : (match.players.find(x => x.won) ?? seen)
  const rest = line.filter(x => x !== star)
  const middle = Math.floor(rest.length / 2)
  const order = [...rest.slice(0, middle), star, ...rest.slice(middle)]
  const units = stand([star, ...rest])
  const credits = creditsOf(match)
  return (
    <div className={s.lineup}>
      <img src={scene(`lineup-${seen.faction}`)} alt="" className={s.scene} />
      <ol className={cx(order.length > 5 && s.crowd)}>
        {order.map((x, i) => (
          <Standing key={i} player={x} unit={units.get(x)!} credit={credits.get(x)!} star={x === star && line.length > 1 ? (together ? 'MVP' : 'Winner') : undefined} />
        ))}
      </ol>
    </div>
  )
}

function Standing({ player: x, unit, credit, star }: { player: MatchPlayer; unit: string; credit: Credit; star?: string }) {
  return (
    <li className={cx(star && s.star)}>
      <img src={figure(unit)} alt="" />
      <div>
        {star && <small>{star}</small>}
        <h2>
          <i style={{ background: colourHex(x.colour) }} />
          {x.ai || x.me ? called(x) : <ProfileLink name={x.name} />}
        </h2>
        {credit.title && <b>{credit.title}</b>}
        <p>{credit.deed}</p>
      </div>
    </li>
  )
}

function Players({ match, seen }: Part) {
  const credits = creditsOf(match)
  const zones = hasZones(match)
  const teams = [...new Set(match.players.map(x => x.team))].map(t => match.players.filter(x => x.team === t))
  return (
    <Scroll className={cx(!zones && s.zoneless)}>
      <div className={cx(s.row, s.titles)}>
        <span>Player</span>
        {zones && <span>Zones</span>}
        <span>Defended</span>
        <span>Defeated</span>
        {zones && <span>Requisition</span>}
      </div>
      {teams.map((team, i) => (
        <div key={i} className={s.team}>
          {(teams.length > 1 || team[0].won) && (
            <h3>
              {teams.length === 1 ? 'Together' : `Team ${i + 1}`} {team[0].won && <b>Won</b>}
            </h3>
          )}
          {team.map((x, j) => (
            <div key={j} className={cx(s.row, x === seen && s.mine)}>
              <Who player={x} award={credits.get(x)!.title ?? credits.get(x)!.deed} />
              {zones && <Count value={x.zones} note={`held ${x.held} min`} />}
              <Count value={x.defended} />
              <Count value={x.kills} note={`${x.lost} lost`} />
              {zones && <Count value={x.collected} />}
            </div>
          ))}
        </div>
      ))}
    </Scroll>
  )
}

function Count({ value, note }: { value: number; note?: string }) {
  return (
    <span>
      {format(value)}
      {note && <small>{note}</small>}
    </span>
  )
}

function Armies({ match, seen }: Part) {
  return (
    <Scroll>
      {match.players.map((x, i) => (
        <div key={i} className={cx(s.army, x === seen && s.mine)}>
          <Who player={x} award={`${x.built.reduce((n, b) => n + b.count, 0)} made, ${x.lost} lost`} />
          <div>
            {x.built.map(b => {
              const unit = units.find(u => u.id === b.unit)!
              return (
                <span key={b.unit} title={`${unit.name}: ${b.count} made, ${b.lost} lost`}>
                  <img src={unit.portrait} alt={unit.name} />
                  <b>{b.count}</b>
                  {b.lost > 0 && (
                    <small>
                      <Skull size={16} aria-label="Lost" /> {b.lost}
                    </small>
                  )}
                </span>
              )
            })}
          </div>
        </div>
      ))}
    </Scroll>
  )
}

const spending = ['units', 'buildings', 'upgrades'] as const

function OverTime({ match, seen }: Part) {
  const [metric, setMetric] = useState<'army' | 'bank'>('army')
  const totals = match.players.map(x => x.spent.units + x.spent.buildings + x.spent.upgrades)
  const most = Math.max(...totals)
  return (
    <Scroll className={s.time}>
      <div className={s.metric}>
        <Choice
          options={[
            { id: 'army', label: 'Army size' },
            { id: 'bank', label: 'Requisition' },
          ]}
          value={metric}
          onChange={m => setMetric(m as typeof metric)}
        />
      </div>
      <Chart key={metric} label={metric === 'army' ? 'Army size' : 'Requisition'} series={match.players.map(x => ({ name: called(x), colour: colourHex(x.colour), values: x[metric], me: x === seen }))} />
      <h3 className={s.key}>
        Where the requisition went
        {spending.map(k => (
          <span key={k}>
            <i className={s[k]} /> {k}
          </span>
        ))}
      </h3>
      {match.players.map((x, i) => (
        <div key={i} className={s.spent}>
          <span>{called(x)}</span>
          <span className={s.stack}>
            <span style={{ width: `${(totals[i] / most) * 100}%` }}>
              {spending.map(k => (
                <i key={k} className={s[k]} style={{ flex: x.spent[k] }} title={`${format(x.spent[k])} on ${k}`} />
              ))}
            </span>
          </span>
          <b>{format(totals[i])}</b>
        </div>
      ))}
    </Scroll>
  )
}

const panels: Record<View, (part: Part) => ReactNode> = { lineup: LineUp, players: Players, units: Armies, time: OverTime }
