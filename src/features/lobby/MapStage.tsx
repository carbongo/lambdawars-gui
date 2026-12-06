import { Bot } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { colourHex, mapById } from '../../data/game'
import { me } from '../../data/lobbies'
import { cx } from '../../lib/cx'
import type { Action, Lobby } from './model'
import styles from './MapStage.module.css'

type MapStageProps = {
  lobby: Lobby
  dispatch: (a: Action) => void
  hovered: string | null
  onHover: (slot: string | null) => void
  children?: ReactNode
}

export function MapStage({ lobby, dispatch, hovered, onHover, children }: MapStageProps) {
  const map = mapById(lobby.map)
  const slotAt = new Map(lobby.slots.map(s => [s.spot, s]))

  return (
    <div className={styles.cell}>
      <div className={styles.stage}>
        <img key={map.id} className={styles.overview} src={map.image} alt={`${map.name} overview`} />
        {map.spots.map((spot, i) => {
          const slot = slotAt.get(i)
          const o = slot?.occupant
          const pos = { left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }
          if (!slot) return <span key={i} className={styles.unused} style={pos} />
          const hover = { onPointerEnter: () => onHover(slot.id), onPointerLeave: () => onHover(null) }
          return o ? (
            <span
              key={i}
              className={cx(styles.spot, o.id === me.id && styles.mine, hovered === slot.id && styles.active)}
              style={{ ...pos, '--colour': colourHex(o.colour) } as CSSProperties}
              title={o.ai ? 'AI' : o.name}
              {...hover}
            >
              {o.ai ? <Bot size={18} aria-hidden /> : o.name[0]}
            </span>
          ) : (
            <button
              key={i}
              type="button"
              className={cx(styles.spot, styles.open, hovered === slot.id && styles.active)}
              style={pos}
              title="Sit here"
              onClick={() => dispatch({ type: 'take', slot: slot.id, me: { ...me, faction: 'rebels', colour: 'orange', ready: false } })}
              {...hover}
            >
              +
            </button>
          )
        })}
        {children}
      </div>
    </div>
  )
}
