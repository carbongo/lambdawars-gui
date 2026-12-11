import { Factory, Heart, ShieldAlert, Swords, Users, Zap } from 'lucide-react'
import type { CSSProperties } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { FactionEmblem } from '../../components/ui/FactionEmblem'
import * as art from '../../data/art'
import { units, type Unit, type UnitFaction } from '../../data/units'
import { cx } from '../../lib/cx'
import styles from './UnitGuideScreen.module.css'

const resourceColour: Record<string, string> = { Requisition: '#ff8a4c', Scrap: '#c9b48a', Power: '#7cc4ff' }
const maxHealth = Math.max(...units.map(u => u.health))
const maxSpeed = Math.max(...units.map(u => u.speed ?? 0))

export function UnitGuideScreen({ arg, onPick }: { arg: string; onPick: (id: string) => void }) {
  const unit = units.find(u => u.id === arg) ?? units[0]
  const faction = unit.faction
  const roster = units.filter(u => u.faction === faction)
  const pickFaction = (f: UnitFaction) => f !== faction && onPick(units.find(u => u.faction === f)!.id)

  return (
    <section className={cx(styles.guide, styles[faction])}>
      <KeyArt images={[art.rebelBase, art.combineBase]} index={faction === 'rebels' ? 0 : 1} blurred />

      <div className={styles.left}>
        <div className={styles.factions}>
          {(['rebels', 'combine'] as const).map(f => (
            <button key={f} type="button" className={cx(styles.faction, f === faction && styles.on)} onClick={() => pickFaction(f)}>
              <FactionEmblem faction={f} size={26} />
              {f === 'rebels' ? 'Rebels' : 'Combine'}
            </button>
          ))}
        </div>
        <div className={styles.grid}>
          {roster.map(u => (
            <button key={u.id} type="button" className={cx(styles.tile, u === unit && styles.picked)} title={u.name} onClick={() => onPick(u.id)}>
              <img src={u.portrait} alt="" />
              <span>{u.name}</span>
            </button>
          ))}
        </div>
      </div>

      <article key={unit.id} className={styles.detail}>
        <div className={styles.hero}>
          <img src={unit.portrait} alt="" className={styles.portrait} />
          <div>
            <span className={styles.role}>{unit.role}</span>
            <h1>{unit.name}</h1>
            <div className={styles.cost}>
              {Object.entries(unit.cost).map(([res, n]) => (
                <span key={res} style={{ '--res': resourceColour[res] ?? '#ccc' } as CSSProperties}>
                  <b>{n}</b> {res}
                </span>
              ))}
              <span className={styles.pop}>
                <Users size={15} aria-hidden /> {unit.population}
              </span>
            </div>
          </div>
        </div>

        <p className={styles.description}>{unit.description}</p>

        <dl className={styles.stats}>
          <Stat icon={Heart} label="Health" value={unit.health} share={unit.health / maxHealth} />
          {unit.speed && <Stat icon={Zap} label="Speed" value={speedWord(unit.speed)} share={unit.speed / maxSpeed} />}
          {unit.attack && (
            <div className={styles.stat}>
              <dt>
                <Swords size={18} aria-hidden /> Attack
              </dt>
              <dd>{unit.attack}</dd>
            </div>
          )}
          <div className={styles.stat}>
            <dt>
              <Factory size={18} aria-hidden /> Made at
            </dt>
            <dd>{unit.producedAt.join(', ')}</dd>
          </div>
        </dl>

        {unit.abilities.length > 0 && (
          <div className={styles.abilities}>
            {unit.abilities.map(a => (
              <span key={a}>{a}</span>
            ))}
          </div>
        )}

        <div className={styles.matchups}>
          <Matchup title="Good against" icon={Swords} ids={unit.strongAgainst} onPick={onPick} tone="good" />
          <Matchup title="Watch out for" icon={ShieldAlert} ids={unit.weakAgainst} onPick={onPick} tone="bad" />
        </div>
      </article>
    </section>
  )
}

const speedWord = (speed: number) => (speed > 300 ? 'Very fast' : speed > 240 ? 'Fast' : speed > 180 ? 'Normal' : 'Slow')

function Stat({ icon: IconSvg, label, value, share }: { icon: typeof Heart; label: string; value: string | number; share: number }) {
  return (
    <div className={styles.stat}>
      <dt>
        <IconSvg size={18} aria-hidden /> {label}
      </dt>
      <dd>
        {value}
        <span className={styles.meter}>
          <span style={{ width: `${Math.max(6, share * 100)}%` }} />
        </span>
      </dd>
    </div>
  )
}

type MatchupProps = { title: string; icon: typeof Heart; ids: string[]; tone: 'good' | 'bad'; onPick: (id: string) => void }

function Matchup({ title, icon: IconSvg, ids, tone, onPick }: MatchupProps) {
  const list = ids.map(id => units.find(u => u.id === id)).filter((u): u is Unit => !!u)
  if (!list.length) return null
  return (
    <div className={cx(styles.matchup, styles[tone])}>
      <h3>
        <IconSvg size={18} aria-hidden /> {title}
      </h3>
      <div>
        {list.map(u => (
          <button key={u.id} type="button" onClick={() => onPick(u.id)} title={u.name}>
            <img src={u.portrait} alt="" />
            <span>{u.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
