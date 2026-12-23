import { Volume2, Users as People } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { units, voices, type Unit, type UnitFaction } from '../../../data/units'
import { inMode, statOf, type GuideMode, type Stat } from '../../../data/unitStats'
import { cx } from '../../../lib/cx'
import { hush, speak } from '../../../lib/sounds'
import { Head } from '../Head'
import { Choice, Scroll } from '../kit'
import { visit } from '../open'
import { figure, scene } from '../pictures'
import { Swap } from '../Swap'
import { Tabs } from '../Tabs'
import p from '../panes.module.css'
import s from './Units.module.css'

const order: UnitFaction[] = ['rebels', 'combine']
const names = { rebels: 'Rebels', combine: 'Combine' }
const colours: Record<string, string> = { Requisition: '#ff8a4c', Scrap: '#c9b48a', Power: '#7cc4ff' }
const modes: { id: GuideMode; label: string }[] = [
  { id: 'standard', label: 'Standard' },
  { id: 'overrun', label: 'Overrun' },
]
const stats: { id: Stat; label: string; unit?: string }[] = [
  { id: 'health', label: 'Health' },
  { id: 'damage', label: 'Damage' },
  { id: 'speed', label: 'Speed' },
  { id: 'rate', label: 'Fire rate', unit: '/s' },
  { id: 'vision', label: 'Vision' },
  { id: 'range', label: 'Range' },
]

const pick = (id: string) => visit(`units/${id}`, { replace: true })

export function Units({ arg }: { arg: string }) {
  const [mode, setMode] = useState<GuideMode>('standard')
  const here = units.flatMap(u => inMode(u, mode) ?? [])
  const roster = (f: UnitFaction) => here.filter(u => u.faction === f)
  const base = units.find(u => u.id === arg) ?? units[0]
  const unit = here.find(u => u.id === base.id) ?? roster(base.faction)[0]
  return (
    <>
      <Head title="Unit guide" parent="factions">
        <Choice options={modes} value={mode} onChange={id => setMode(id as GuideMode)} />
      </Head>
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
                <button key={u.id} type="button" className={cx(u.id === unit.id && s.picked)} onClick={() => pick(u.id)}>
                  <img src={u.portrait} alt="" /> <span>{u.name}</span>
                </button>
              ))}
            </div>
          )}
        </Swap>
      </section>

      <section className={s.facts}>
        <dl>
          {stats.map(stat => (
            <Bar key={stat.id} {...stat} {...statOf(unit, stat.id)} usual={statOf(units.find(u => u.id === unit.id)!, stat.id).value} />
          ))}
          <div className={s.word}>
            <dt>Armour</dt>
            <dd>{unit.armour}</dd>
          </div>
          <div className={s.word}>
            <dt>Made at</dt>
            <dd>{unit.producedAt.join(', ')}</dd>
          </div>
        </dl>
        <Matchup title="Good against" ids={unit.strongAgainst} />
        <Matchup title="Watch out for" ids={unit.weakAgainst} />
      </section>

      <Portrait key={unit.id} unit={unit} overrun={mode === 'overrun'} />
    </>
  )
}

function Bar({ label, unit, value, share, usual }: { label: string; unit?: string; value?: number; share: number; usual?: number }) {
  return (
    <div className={cx(value !== usual && s.differs)}>
      <dt>{label}</dt>
      <dd>{value ? <>{value}{unit && <small> {unit}</small>}</> : value === 0 ? 'Touch' : '–'}</dd>
      <i>
        <u style={{ width: `${share * 100}%` }} />
      </i>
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

function useVoice(unit: Unit) {
  const [talking, setTalking] = useState(false)
  const last = useRef('')
  useEffect(() => hush, [])
  const talk = async () => {
    const lines = voices[unit.voice].filter(l => l !== last.current)
    const line = lines[Math.floor(Math.random() * lines.length)]
    last.current = line
    setTalking(true)
    await speak(line)
    if (last.current === line) setTalking(false)
  }
  return { talking, talk }
}

function Portrait({ unit, overrun }: { unit: Unit; overrun: boolean }) {
  const { talking, talk } = useVoice(unit)
  return (
    <aside className={cx(p.side, s.portrait)}>
      <img src={scene(`side-${unit.faction}`)} alt="" className={s.scene} />
      <img src={figure(unit.id)} alt="" className={cx(s.figure, floats.has(unit.id) && s.floats)} />
      <button type="button" className={cx(s.talk, talking && s.talking)} aria-label={`Hear ${unit.name}`} onClick={talk}>
        <Volume2 size={30} aria-hidden />
      </button>
      <div className={s.about}>
        <small>{unit.role}</small>
        <h2>{unit.name}</h2>
        <p className={cx(s.cost, overrun && s.differs)}>
          {Object.entries(unit.cost).map(([name, n]) => (
            <span key={name}>
              <b style={{ color: colours[name] }}>{n}</b> {name === 'Kills' && n === 1 ? 'Kill' : name}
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
