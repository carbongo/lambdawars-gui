import { Clock, Swords, Trophy } from 'lucide-react'
import type { CSSProperties } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { Avatar } from '../../components/ui/Avatar'
import { FactionEmblem } from '../../components/ui/FactionEmblem'
import * as art from '../../data/art'
import { mapById, modeById } from '../../data/game'
import { career, matches } from '../../data/matches'
import { player } from '../../data/mock'
import { when } from '../../data/saves'
import { cx } from '../../lib/cx'
import styles from './ProfileScreen.module.css'

export function ProfileScreen({ onMatch }: { onMatch: (id: string) => void }) {
  const rate = Math.round((career.wins / career.games) * 100)
  const favourite = career.rebels >= career.combine ? 'rebels' : 'combine'
  const share = Math.round((Math.max(career.rebels, career.combine) / career.games) * 100)

  return (
    <section className={styles.profile}>
      <KeyArt images={[art.rebelsVsCombine]} index={0} blurred />

      <header className={styles.head}>
        <Avatar name={player.name} src={player.avatar} size={112} />
        <div>
          <h1>{player.name}</h1>
          <p>Commander since 2021</p>
        </div>
      </header>

      <div className={styles.tiles}>
        <div className={styles.tile}>
          <Clock size={26} aria-hidden />
          <b>{career.hours} h</b>
          <small>played</small>
        </div>
        <div className={styles.tile}>
          <Swords size={26} aria-hidden />
          <b>{career.games}</b>
          <small>games</small>
        </div>
        <div className={styles.tile}>
          <span className={styles.ring} style={{ '--rate': `${rate}%` } as CSSProperties}>
            <Trophy size={20} aria-hidden />
          </span>
          <b>{rate}%</b>
          <small>{career.wins} wins</small>
        </div>
        <div className={styles.tile}>
          <FactionEmblem faction={favourite} size={30} />
          <b>{favourite === 'rebels' ? 'Rebels' : 'Combine'}</b>
          <small>{share}% of your games</small>
        </div>
      </div>

      <h2 className={styles.label}>Recent games</h2>
      <div className={styles.matches}>
        {matches.map(m => {
          const map = mapById(m.map)
          const me = m.players.find(p => p.me)!
          return (
            <button key={m.id} type="button" className={cx(styles.match, m.won ? styles.win : styles.loss)} onClick={() => onMatch(m.id)}>
              <span className={styles.art} style={{ backgroundImage: `url(${map.image})` }} />
              <span className={styles.ribbon}>{m.won ? 'Victory' : 'Defeat'}</span>
              <span className={styles.text}>
                <span className={styles.row}>
                  <FactionEmblem faction={me.faction} size={20} />
                  <b>{map.name}</b>
                </span>
                <small>
                  {modeById(m.mode).name} · {m.setup === 'FFA' ? 'Free for all' : m.setup} · {m.minutes} min
                </small>
                <small className={styles.when}>{when(m.date)}</small>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
