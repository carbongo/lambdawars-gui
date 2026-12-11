import { Bot, Lightbulb } from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { Avatar } from '../../components/ui/Avatar'
import { FactionEmblem } from '../../components/ui/FactionEmblem'
import { colourHex, mapById } from '../../data/game'
import { sessionFor } from '../../data/session'
import { tips } from '../../data/tips'
import { cx } from '../../lib/cx'
import styles from './LoadingScreen.module.css'

const DURATION = 6500

export function LoadingScreen({ arg, onReady }: { arg: string; onReady: () => void }) {
  const [session] = useState(() => sessionFor(arg))
  const [tip, setTip] = useState(() => Math.floor(Math.random() * tips.length))
  const [done, setDone] = useState(false)
  const { lobby } = session
  const map = lobby && mapById(lobby.map)
  const teams = lobby ? [...new Set(lobby.slots.map(s => s.team))].map(t => lobby.slots.filter(s => s.team === t && s.occupant)).filter(t => t.length) : []

  useEffect(() => {
    const id = setInterval(() => setTip(t => (t + 1) % tips.length), 4200)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!done) return
    const id = setTimeout(onReady, 700)
    return () => clearTimeout(id)
  }, [done, onReady])

  return (
    <section className={styles.loading}>
      <KeyArt images={[session.image]} index={0} blurred />

      <header className={styles.head}>
        <span className={styles.detail}>{session.detail}</span>
        <h1 className={styles.title}>{session.title}</h1>
      </header>

      <div className={styles.stage}>
        <div className={cx(styles.picture, !map && styles.wide)}>
          <img src={session.image} alt="" />
          {map &&
            lobby.slots.map(s => {
              const o = s.occupant
              const spot = map.spots[s.spot]
              if (!o) return null
              return (
                <span
                  key={s.id}
                  className={styles.spot}
                  style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%`, '--colour': colourHex(o.colour) } as CSSProperties}
                >
                  {o.ai ? <Bot size={16} aria-hidden /> : o.name[0]}
                </span>
              )
            })}
        </div>

        {teams.length > 0 && (
          <div className={styles.teams}>
            {teams.map((team, i) => (
              <div key={i} className={styles.team}>
                {i > 0 && <span className={styles.vs}>vs</span>}
                {team.map(({ id, occupant: o }) => (
                  <div key={id} className={styles.player} style={{ '--colour': colourHex(o!.colour) } as CSSProperties}>
                    {o!.ai ? (
                      <span className={styles.ai}>
                        <Bot size={22} aria-hidden />
                      </span>
                    ) : (
                      <Avatar name={o!.name} src={o!.avatar} size={44} />
                    )}
                    <b>{o!.ai ? `AI · ${o!.ai}` : o!.name}</b>
                    <FactionEmblem faction={o!.faction} size={26} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      <footer className={styles.foot}>
        <p key={tip} className={styles.tip}>
          <Lightbulb size={22} aria-hidden />
          {tips[tip]}
        </p>
        <div className={styles.bar}>
          <span style={{ animationDuration: `${DURATION}ms` }} onAnimationEnd={() => setDone(true)} />
        </div>
        <span className={styles.status}>{done ? 'Ready' : 'Getting the battlefield ready…'}</span>
      </footer>
    </section>
  )
}
