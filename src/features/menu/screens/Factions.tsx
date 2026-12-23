import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { units } from '../../../data/units'
import { factions } from '../../factions/factions'
import { open } from '../open'
import { figure, scene } from '../pictures'
import s from './Factions.module.css'

const squads = { rebels: ['vortigaunt', 'rebel-medic', 'rebel-veteran'], combine: ['hunter', 'metropolice', 'combine-elite'] }

export function Factions() {
  return (
    <div className={s.sides}>
      {factions.map(f => {
        const roster = units.filter(u => u.faction === f.id)
        return (
          <button key={f.id} type="button" className={s.side} onClick={open(`units/${roster[0].id}`)}>
            <img src={scene(`side-${f.id}`)} alt="" className={s.scene} />
            <span className={s.squad}>
              {squads[f.id].map(u => (
                <img key={u} src={figure(u)} alt="" />
              ))}
            </span>
            <span className={s.text}>
              <small>{f.tagline}</small>
              <b>
                <FactionEmblem faction={f.id} size={72} /> {f.name}
              </b>
              <span>{f.summary}</span>
              {f.traits.map(({ icon: Icon, text }) => (
                <span key={text} className={s.trait}>
                  <Icon size={28} aria-hidden /> {text}
                </span>
              ))}
              <em>See all {roster.length} units</em>
            </span>
          </button>
        )
      })}
    </div>
  )
}
