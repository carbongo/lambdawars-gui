import { ExternalLink, Film } from 'lucide-react'
import { useState } from 'react'
import { Avatar } from '../../../components/ui/Avatar'
import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { mapById, modeById } from '../../../data/game'
import { player } from '../../../data/mock'
import { profileOf } from '../../../data/profiles'
import { when } from '../../../data/saves'
import { cx } from '../../../lib/cx'
import { Head } from '../Head'
import { Scroll } from '../kit'
import { open } from '../open'
import { figure, scene } from '../pictures'
import p from '../panes.module.css'
import s from './Profile.module.css'

const seeSteam = (name: string) => window.open(`https://steamcommunity.com/search/users/#text=${encodeURIComponent(name)}`, '_blank', 'noopener')

export function Profile({ arg }: { arg: string }) {
  const name = arg || player.name
  const [who] = useState(() => profileOf(name))
  const favourite = who.rebels >= who.combine ? 'rebels' : 'combine'
  const share = Math.round((who[favourite] / who.games) * 100)
  const rate = Math.round((who.wins / who.games) * 100)

  return (
    <>
      <Head title={who.me ? 'My profile' : `${name}'s profile`} parent="home" />
      <aside className={cx(p.side, s.side)}>
        <img src={scene(`side-${favourite}`)} alt="" className={s.scene} />
        <img src={figure(favourite === 'rebels' ? 'rebel-ar2' : 'combine-elite')} alt="" className={s.figure} />
        <div className={s.me}>
          <Avatar name={name} src={who.avatar} size={104} />
          <span>
            <h2>{name}</h2>
            Commander since {who.since}
          </span>
        </div>
        {!who.me && (
          <button type="button" className={s.steam} title="Opens in your browser" onClick={() => seeSteam(name)}>
            Steam profile <ExternalLink size={20} aria-hidden />
          </button>
        )}
        <dl>
          <div>
            <dd>{who.hours} h</dd>
            <dt>played</dt>
          </div>
          <div>
            <dd>{who.games}</dd>
            <dt>games</dt>
          </div>
          <div>
            <dd>{rate}%</dd>
            <dt>won, {who.wins} games</dt>
          </div>
          <div>
            <dd>
              <FactionEmblem faction={favourite} size={36} /> {favourite === 'rebels' ? 'Rebels' : 'Combine'}
            </dd>
            <dt>{share}% of {who.me ? 'your' : 'their'} games</dt>
          </div>
        </dl>
      </aside>

      <section className={cx(p.main, s.games)}>
        <div className={cx(p.titles, s.cols)}>
          <span>Recent games</span>
          <span>Mode</span>
          <span>Result</span>
          <span>When</span>
        </div>
        <Scroll>
          {who.matches.map(m => {
            const x = m.players.find(y => y.name === name)!
            return (
              <div key={m.id} className={s.entry}>
                <button type="button" className={cx(p.row, s.cols, s.match)} onClick={open(who.me ? `results/${m.id}` : `results/${m.id}/${name}`)}>
                  <span className={s.where}>
                    <img src={mapById(m.map).image} alt="" /> {mapById(m.map).name}
                    <FactionEmblem faction={x.faction} size={28} />
                  </span>
                  <span>
                    {modeById(m.mode).name}{' '}
                    <small>
                      {m.setup === 'FFA' ? (modeById(m.mode).teams ? 'Everyone alone' : 'Together') : m.setup} · {m.minutes} min
                    </small>
                  </span>
                  <b className={cx(x.won && s.won)}>{x.won ? 'Victory' : 'Defeat'}</b>
                  <span className={s.when}>{when(m.date)}</span>
                </button>
                {m.recorded && (
                  <button type="button" className={s.watch} onClick={open(`loading/watch-${m.id}`)}>
                    <Film size={22} aria-hidden /> Watch
                  </button>
                )}
              </div>
            )
          })}
        </Scroll>
      </section>
    </>
  )
}
