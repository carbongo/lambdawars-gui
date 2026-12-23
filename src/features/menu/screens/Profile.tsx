import { Film } from 'lucide-react'
import { Avatar } from '../../../components/ui/Avatar'
import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { mapById, modeById } from '../../../data/game'
import { career, matches } from '../../../data/matches'
import { player } from '../../../data/mock'
import { when } from '../../../data/saves'
import { cx } from '../../../lib/cx'
import { Head } from '../Head'
import { Scroll } from '../kit'
import { open } from '../open'
import { figure, scene } from '../pictures'
import p from '../panes.module.css'
import s from './Profile.module.css'

const favourite = career.rebels >= career.combine ? 'rebels' : 'combine'
const share = Math.round((career[favourite] / career.games) * 100)
const rate = Math.round((career.wins / career.games) * 100)

export function Profile() {
  return (
    <>
      <Head title="Profile" parent="home" />
      <section className={p.main}>
        <div className={cx(p.titles, s.cols)}>
          <span>Recent games</span>
          <span>Mode</span>
          <span>Result</span>
          <span>When</span>
        </div>
        <Scroll>
          {matches.map(m => (
            <div key={m.id} className={s.entry}>
              <button type="button" className={cx(p.row, s.cols, s.match)} onClick={open(`results/${m.id}`)}>
                <span className={s.where}>
                  <img src={mapById(m.map).image} alt="" /> {mapById(m.map).name}
                  <FactionEmblem faction={m.players.find(x => x.me)!.faction} size={28} />
                </span>
                <span>
                  {modeById(m.mode).name}{' '}
                  <small>
                    {m.setup === 'FFA' ? (modeById(m.mode).teams ? 'Everyone alone' : 'Together') : m.setup} · {m.minutes} min
                  </small>
                </span>
                <b className={cx(m.won && s.won)}>{m.won ? 'Victory' : 'Defeat'}</b>
                <span className={s.when}>{when(m.date)}</span>
              </button>
              {m.recorded && (
                <button type="button" className={s.watch} onClick={open(`loading/watch-${m.id}`)}>
                  <Film size={22} aria-hidden /> Watch
                </button>
              )}
            </div>
          ))}
        </Scroll>
      </section>

      <aside className={cx(p.side, s.side)}>
        <img src={scene(`side-${favourite}`)} alt="" className={s.scene} />
        <img src={figure(favourite === 'rebels' ? 'rebel-ar2' : 'combine-elite')} alt="" className={s.figure} />
        <div className={s.me}>
          <Avatar name={player.name} src={player.avatar} size={104} />
          <span>
            <h2>{player.name}</h2>
            Commander since 2021
          </span>
        </div>
        <dl>
          <div>
            <dd>{career.hours} h</dd>
            <dt>played</dt>
          </div>
          <div>
            <dd>{career.games}</dd>
            <dt>games</dt>
          </div>
          <div>
            <dd>{rate}%</dd>
            <dt>won, {career.wins} games</dt>
          </div>
          <div>
            <dd>
              <FactionEmblem faction={favourite} size={36} /> {favourite === 'rebels' ? 'Rebels' : 'Combine'}
            </dd>
            <dt>{share}% of your games</dt>
          </div>
        </dl>
      </aside>
    </>
  )
}
