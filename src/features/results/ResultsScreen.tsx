import { BarChart3, Bot, Crown, Medal, Swords, Users } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { FactionEmblem } from '../../components/ui/FactionEmblem'
import { Segmented } from '../../components/ui/Segmented'
import { Tabs } from '../../components/ui/Tabs'
import { colourHex, mapById, modeById } from '../../data/game'
import { matchById, type Match, type MatchPlayer } from '../../data/matches'
import { when } from '../../data/saves'
import { units } from '../../data/units'
import { cx } from '../../lib/cx'
import { LineChart } from './LineChart'
import styles from './ResultsScreen.module.css'

type View = 'summary' | 'units' | 'time'

const awards: { id: string; label: string; pick: (p: MatchPlayer) => number }[] = [
  { id: 'kills', label: 'Most defeated', pick: p => p.kills },
  { id: 'economy', label: 'Richest', pick: p => p.collected },
  { id: 'army', label: 'Biggest army', pick: p => Math.max(...p.army) },
  { id: 'careful', label: 'Fewest losses', pick: p => -p.lost },
]

function awardsFor(match: Match) {
  const given = new Map<MatchPlayer, string>()
  for (const a of awards) {
    const best = [...match.players].sort((x, y) => a.pick(y) - a.pick(x))[0]
    if (!given.has(best)) given.set(best, a.label)
  }
  return given
}

const format = new Intl.NumberFormat('en').format

type ResultsScreenProps = { arg: string; onPlayAgain: (match: Match) => void; onDone: () => void }

export function ResultsScreen({ arg, onPlayAgain, onDone }: ResultsScreenProps) {
  const [match] = useState(() => matchById(arg))
  const [view, setView] = useState<View>('summary')
  const [metric, setMetric] = useState<'bank' | 'army'>('army')
  const map = mapById(match.map)
  const teams = [...new Set(match.players.map(p => p.team))].map(t => match.players.filter(p => p.team === t))
  const given = awardsFor(match)

  return (
    <section className={cx(styles.results, match.won ? styles.won : styles.lost)}>
      <KeyArt images={[map.image]} index={0} blurred />

      <header className={styles.hero}>
        <h1 className={styles.verdict}>{match.won ? 'Victory' : 'Defeat'}</h1>
        <p className={styles.meta}>
          {modeById(match.mode).name} · {match.setup === 'FFA' ? 'Free for all' : match.setup} · {map.name} · {match.minutes} min · {when(match.date)}
        </p>
      </header>

      <div className={styles.body}>
        <Tabs
          tabs={[
            { id: 'summary', label: 'Summary', icon: Users },
            { id: 'units', label: 'Units', icon: Swords },
            { id: 'time', label: 'Over time', icon: BarChart3 },
          ]}
          value={view}
          onChange={setView}
        />

        <div key={view} className={styles.view}>
          {view === 'summary' && (
            <div className={styles.teams}>
              {teams.map((team, t) => (
                <div key={t} className={styles.team}>
                  {t > 0 && <span className={styles.vs}>vs</span>}
                  {team.map((p, i) => (
                    <PlayerCard key={p.name + i} player={p} award={given.get(p)} />
                  ))}
                </div>
              ))}
            </div>
          )}

          {view === 'units' && (
            <div className={styles.rosters}>
              {match.players.map((p, i) => (
                <div key={p.name + i} className={styles.roster} style={{ '--colour': colourHex(p.colour) } as CSSProperties}>
                  <div className={styles.who}>
                    <FactionEmblem faction={p.faction} size={24} />
                    <b>{p.me ? 'You' : p.name}</b>
                    <small>
                      {p.built.reduce((a, b) => a + b.count, 0)} made · {p.lost} lost
                    </small>
                  </div>
                  <div className={styles.unitRow}>
                    {p.built.map(b => {
                      const unit = units.find(u => u.id === b.unit)!
                      return (
                        <span key={b.unit} className={styles.unit} title={`${unit.name}: ${b.count} made, ${b.lost} lost`}>
                          <img src={unit.portrait} alt="" />
                          <b>×{b.count}</b>
                          <span className={styles.lostBar} style={{ '--lost': `${(b.lost / b.count) * 100}%` } as CSSProperties} />
                        </span>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {view === 'time' && (
            <div className={styles.time}>
              <Segmented
                options={[
                  { id: 'army', label: 'Army size' },
                  { id: 'bank', label: 'Requisition' },
                ]}
                value={metric}
                onChange={setMetric}
              />
              <LineChart
                key={metric}
                unit={metric === 'army' ? 'Army size' : 'Requisition'}
                series={match.players.map(p => ({ name: p.me ? 'You' : p.name, colour: colourHex(p.colour), values: p[metric], me: p.me }))}
              />
              <div className={styles.spending}>
                <h3>Where the requisition went</h3>
                {match.players.map((p, i) => {
                  const total = p.spent.units + p.spent.buildings + p.spent.upgrades
                  return (
                    <div key={p.name + i} className={styles.spendRow}>
                      <span>{p.me ? 'You' : p.name}</span>
                      <span className={styles.stack}>
                        {(['units', 'buildings', 'upgrades'] as const).map(k => (
                          <span key={k} className={styles[k]} style={{ flex: p.spent[k] }} title={`${k}: ${format(p.spent[k])}`} />
                        ))}
                      </span>
                      <b>{format(total)}</b>
                    </div>
                  )
                })}
                <ul className={styles.key}>
                  <li className={styles.units}>Units</li>
                  <li className={styles.buildings}>Buildings</li>
                  <li className={styles.upgrades}>Upgrades</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className={styles.actions}>
        <Button variant="outline" label="Done" onClick={onDone} />
        <Button variant="cta" label="Play again" onClick={() => onPlayAgain(match)} />
      </footer>
    </section>
  )
}

function PlayerCard({ player: p, award }: { player: MatchPlayer; award?: string }) {
  return (
    <div className={cx(styles.card, p.me && styles.mine)} style={{ '--colour': colourHex(p.colour) } as CSSProperties}>
      <div className={styles.id}>
        {p.ai ? (
          <span className={styles.ai}>
            <Bot size={22} aria-hidden />
          </span>
        ) : (
          <Avatar name={p.name} src={p.avatar} size={48} />
        )}
        <span className={styles.name}>
          <b>
            {p.name}
            {p.me && <em>You</em>}
          </b>
          {award && (
            <small className={styles.award}>
              <Medal size={14} aria-hidden /> {award}
            </small>
          )}
        </span>
        {p.won && <Crown className={styles.crown} size={22} aria-label="Winner" />}
        <FactionEmblem faction={p.faction} size={30} />
      </div>
      <div className={styles.score}>
        <b>{format(p.score)}</b>
        <small>points</small>
      </div>
      <dl className={styles.stats}>
        <div>
          <dt>Defeated</dt>
          <dd>{p.kills}</dd>
        </div>
        <div>
          <dt>Lost</dt>
          <dd>{p.lost}</dd>
        </div>
        <div>
          <dt>Requisition</dt>
          <dd>{format(p.collected)}</dd>
        </div>
      </dl>
    </div>
  )
}
