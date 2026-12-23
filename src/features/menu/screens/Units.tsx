import { Factory, Heart, Swords, Users as People, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { units, type Unit, type UnitFaction } from '../../../data/units'
import { cx } from '../../../lib/cx'
import { Head } from '../Head'
import { Scroll } from '../kit'
import { visit } from '../open'
import { figure, scene } from '../pictures'
import { Swap } from '../Swap'
import { Tabs } from '../Tabs'
import p from '../panes.module.css'
import s from './Units.module.css'

const order: UnitFaction[] = ['rebels', 'combine']
const names = { rebels: 'Rebels', combine: 'Combine' }
const colours: Record<string, string> = { Requisition: '#ff8a4c', Scrap: '#c9b48a', Power: '#7cc4ff' }
const strongest = Math.max(...units.map(u => u.health))
const fastest = Math.max(...units.map(u => u.speed ?? 0))
const pace = (speed: number) => (speed > 300 ? 'Very fast' : speed > 240 ? 'Fast' : speed > 180 ? 'Normal' : 'Slow')

const pick = (id: string) => visit(`units/${id}`, { replace: true })
const roster = (f: UnitFaction) => units.filter(u => u.faction === f)

export function Units({ arg }: { arg: string }) {
  const unit = units.find(u => u.id === arg) ?? units[0]
  return (
    <>
      <Head title="Unit guide" parent="factions" />
      <section className={s.roster}>
        <Tabs
          className={s.tabs}
          value={unit.faction}
          onChange={f => pick(roster(f)[0].id)}
          tabs={order.map(id => ({ id, label: <><FactionEmblem faction={id} size={34} /> {names[id]} <small>{roster(id).length} units</small></> }))}
        />
        <Swap id={unit.faction} rank={id => order.indexOf(id)} className={s.body}>
          {shown => (
            <div className={s.grid}>
              {roster(shown).map(u => (
                <button key={u.id} type="button" className={cx(u === unit && s.picked)} onClick={() => pick(u.id)}>
                  <img src={u.portrait} alt="" /> <span>{u.name}</span>
                </button>
              ))}
            </div>
          )}
        </Swap>
      </section>

      <section className={s.facts}>
        <dl>
          <Fact icon={<Heart size={26} aria-hidden />} label="Health" share={unit.health / strongest}>
            {unit.health}
          </Fact>
          {unit.speed && (
            <Fact icon={<Zap size={26} aria-hidden />} label="Speed" share={unit.speed / fastest}>
              {pace(unit.speed)}
            </Fact>
          )}
          {unit.attack && (
            <Fact icon={<Swords size={26} aria-hidden />} label="Attack">
              {unit.attack}
            </Fact>
          )}
          <Fact icon={<Factory size={26} aria-hidden />} label="Made at">
            {unit.producedAt.join(', ')}
          </Fact>
        </dl>
        <Matchup title="Good against" ids={unit.strongAgainst} />
        <Matchup title="Watch out for" ids={unit.weakAgainst} />
      </section>

      <Portrait key={unit.id} unit={unit} />
    </>
  )
}

function Fact({ icon, label, share, children }: { icon: ReactNode; label: string; share?: number; children: ReactNode }) {
  return (
    <div>
      <dt>
        {icon} {label}
      </dt>
      <dd>
        {children}
        {share !== undefined && (
          <i>
            <u style={{ width: `${Math.max(4, share * 100)}%` }} />
          </i>
        )}
      </dd>
    </div>
  )
}

function Matchup({ title, ids }: { title: string; ids: string[] }) {
  const list = ids.map(id => units.find(u => u.id === id)).filter((u): u is Unit => !!u)
  return (
    <div className={s.matchup}>
      <h3>{title}</h3>
      {list.length ? (
        list.slice(0, 3).map(u => (
          <button key={u.id} type="button" onClick={() => pick(u.id)}>
            <img src={u.portrait} alt="" /> {u.name}
          </button>
        ))
      ) : (
        <p>Nothing in particular</p>
      )}
    </div>
  )
}

const floats = new Set(['scanner', 'clawscanner', 'manhack', 'mortar-synth', 'crab-synth', 'rollermine'])

function Portrait({ unit }: { unit: Unit }) {
  return (
    <aside className={cx(p.side, s.portrait)}>
      <img src={scene(`side-${unit.faction}`)} alt="" className={s.scene} />
      <img src={figure(unit.id)} alt="" className={cx(s.figure, floats.has(unit.id) && s.floats)} />
      <div className={s.about}>
        <small>{unit.role}</small>
        <h2>{unit.name}</h2>
        <p className={s.cost}>
          {Object.entries(unit.cost).map(([name, n]) => (
            <span key={name}>
              <b style={{ color: colours[name] }}>{n}</b> {name}
            </span>
          ))}
          <span>
            <People size={24} aria-hidden /> {unit.population} {unit.population === 1 ? 'place' : 'places'}
          </span>
        </p>
        <Scroll className={s.words}>
          <p>{unit.description}</p>
          {unit.abilities.length > 0 && (
            <ul>
              {unit.abilities.map(a => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          )}
        </Scroll>
      </div>
    </aside>
  )
}
