import { Bot } from 'lucide-react'
import { use, useEffect, useState } from 'react'
import { Avatar } from '../../../components/ui/Avatar'
import { FactionEmblem } from '../../../components/ui/FactionEmblem'
import { colourHex, difficulties } from '../../../data/game'
import { sessionFor } from '../../../data/session'
import { tips } from '../../../data/tips'
import type { Lobby } from '../../lobby/model'
import { Ground } from '../Ground'
import { visit } from '../open'
import { modeUnit } from '../pictures'
import { missionUnits, placeFor } from '../places'
import { Live } from '../stage'
import s from './Loading.module.css'

const LASTS = 6500

const teamsOf = (lobby: Lobby) => [...new Set(lobby.slots.map(x => x.team))].map(t => lobby.slots.flatMap(x => (x.team === t && x.occupant ? [x.occupant] : []))).filter(t => t.length)

export function Loading({ arg }: { arg: string }) {
  const live = use(Live)
  const [session] = useState(() => sessionFor(arg))
  const [tip, setTip] = useState(() => Math.floor(Math.random() * tips.length))
  const [done, setDone] = useState(false)
  const { lobby } = session
  const unit = missionUnits[arg.replace('mission-', '')] ?? (lobby ? undefined : arg)

  useEffect(() => {
    if (!live) return
    const id = setInterval(() => setTip(t => (t + 1) % tips.length), 4200)
    return () => clearInterval(id)
  }, [live])

  useEffect(() => {
    if (!done || !live) return
    const id = setTimeout(() => visit(`game/${arg}`, { replace: true }), 700)
    return () => clearTimeout(id)
  }, [done, live, arg])

  return (
    <section className={s.loading}>
      <img src={placeFor(arg, lobby?.mode) ?? session.image} alt="" className={s.scene} />
      <header>
        <small>{session.detail}</small>
        <h1>{session.title}</h1>
      </header>

      {lobby && (
        <div className={s.teams}>
          {teamsOf(lobby).map((team, i) => (
            <div key={i}>
              {lobby.setup !== 'FFA' && <h2>Team {i + 1}</h2>}
              {team.map(o => (
                <p key={o.id} style={{ borderColor: colourHex(o.colour) }}>
                  {o.ai ? <Bot size={40} aria-hidden /> : <Avatar name={o.name} src={o.avatar} size={44} />}
                  {o.name} {o.ai && <small>{difficulties.find(d => d.id === o.ai)!.name}</small>}
                  <FactionEmblem faction={o.faction} size={30} />
                </p>
              ))}
            </div>
          ))}
        </div>
      )}

      {lobby ? (
        <div className={s.map}>
          <Ground lobby={lobby} size={640} />
        </div>
      ) : (
        modeUnit(unit!) && <img src={modeUnit(unit!)} alt="" className={s.unit} />
      )}

      <footer>
        {done ? 'Ready' : 'Getting the battlefield ready'}
        <p key={tip}>
          <b>Tip</b> {tips[tip]}
        </p>
      </footer>
      <i className={s.bar} style={{ animationDuration: `${LASTS}ms` }} onAnimationEnd={() => setDone(true)} />
    </section>
  )
}
