import { Bot, Skull } from 'lucide-react'
import { useState } from 'react'
import { Avatar } from '../../../components/ui/Avatar'
import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { colourHex, mapById, modeById } from '../../../data/game'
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
  { id: 'summary', label: 'Summary' },
  { id: 'units', label: 'Units' },
  { id: 'time', label: 'Over time' },
] as const
type View = (typeof views)[number]['id']

const awards: { label: string; of: (p: MatchPlayer) => number }[] = [
  { label: 'Most defeated', of: x => x.kills },
  { label: 'Richest', of: x => x.collected },
  { label: 'Biggest army', of: x => Math.max(...x.army) },
  { label: 'Fewest losses', of: x => -x.lost },
]

function give(match: Match) {
  const given = new Map<MatchPlayer, string>()
  for (const a of awards) {
    const best = match.players.toSorted((x, y) => a.of(y) - a.of(x))[0]
    if (!given.has(best)) given.set(best, a.label)
  }
  return given
}

const format = new Intl.NumberFormat('en').format
const called = (x: MatchPlayer) => (x.me ? 'You' : x.name)

export function Results({ arg }: { arg: string }) {
  const [id, who] = arg.split('/')
  const [match] = useState(() => (who ? recordingById(id) : matchById(id)))
  const [view, setView] = useState<View>('summary')
  const leave = arg.startsWith('now') ? () => visit('play', { replace: true }) : backTo(who ? `profile/${who}` : 'profile')
  const seen = match.players.find(x => (who ? x.name === who : x.me)) ?? match.players[0]
  const verdict = who ? `${who} ${seen.won ? 'won' : 'lost'}` : seen.won ? 'Victory' : 'Defeat'
  const best = units.find(u => u.id === seen.built[0]?.unit)
  const setup = match.setup === 'FFA' ? (modeById(match.mode).teams ? 'Everyone alone' : 'Together') : match.setup

  return (
    <>
      <Head title={<h1 className={cx(s.verdict, seen.won && s.won)}>{verdict}</h1>} onBack={leave}>
        <p className={s.meta}>
          {modeById(match.mode).name} · {setup} · {mapById(match.map).name} · {match.minutes} min · {when(match.date)}
        </p>
      </Head>

      <section className={p.main}>
        <Tabs tabs={[...views]} value={view} onChange={setView} className={s.tabs} />
        <Swap id={view} rank={id => views.findIndex(v => v.id === id)} className={s.body}>
          {shown => (shown === 'summary' ? <Summary match={match} seen={seen} /> : shown === 'units' ? <Armies match={match} seen={seen} /> : <OverTime match={match} seen={seen} />)}
        </Swap>
      </section>

      <aside className={cx(p.side, s.side)}>
        <img src={scene(`side-${seen.faction}`)} alt="" className={s.scene} />
        {best && <img src={figure(best.id)} alt="" className={s.figure} />}
        <div className={s.about}>
          <small>{best ? `${called(seen)} made ${seen.built[0].count}` : who ? `${who}'s army` : 'Your army'}</small>
          <h2>{best?.name ?? (seen.faction === 'rebels' ? 'Rebels' : 'Combine')}</h2>
        </div>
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

function Summary({ match, seen }: Part) {
  const given = give(match)
  const teams = [...new Set(match.players.map(x => x.team))].map(t => match.players.filter(x => x.team === t))
  return (
    <Scroll>
      <div className={cx(s.row, s.titles)}>
        <span>Player</span>
        <span>Points</span>
        <span>Defeated</span>
        <span>Lost</span>
        <span>Requisition</span>
      </div>
      {teams.map((team, i) => (
        <div key={i} className={s.team}>
          <h3>
            {match.setup === 'FFA' ? 'Players' : `Team ${i + 1}`} {team[0].won && <b>Won</b>}
          </h3>
          {team.map((x, j) => (
            <div key={j} className={cx(s.row, x === seen && s.mine)}>
              <Who player={x} award={given.get(x)} />
              <b>{format(x.score)}</b>
              <span>{x.kills}</span>
              <span>{x.lost}</span>
              <span>{format(x.collected)}</span>
            </div>
          ))}
        </div>
      ))}
    </Scroll>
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
