import { Bot } from 'lucide-react'
import { colourHex, mapById } from '../../data/game'
import { cx } from '../../lib/cx'
import type { Lobby } from '../lobby/model'
import s from './Ground.module.css'

type GroundProps = { lobby: Lobby; size: number; hovered?: string; onHover?: (slot?: string) => void; onTake?: (slot: string) => void }

/** The map from above with who starts where. */
export function Ground({ lobby, size, hovered, onHover, onTake }: GroundProps) {
  const map = mapById(lobby.map)
  return (
    <div className={s.ground} style={{ width: size, height: size }}>
      <img src={map.image} alt={`${map.name} from above`} />
      {lobby.slots.map(({ id, spot, occupant: o }) => (
        <button
          key={id}
          type="button"
          className={cx(s.spot, !o && s.free, hovered === id && s.lit)}
          style={{ left: `${map.spots[spot].x * 100}%`, top: `${map.spots[spot].y * 100}%`, background: o && colourHex(o.colour) }}
          title={o ? o.name : onTake ? 'Start here' : 'Open'}
          tabIndex={onTake ? undefined : -1}
          onPointerEnter={() => onHover?.(id)}
          onPointerLeave={() => onHover?.()}
          onClick={() => !o && onTake?.(id)}
        >
          {o?.ai ? <Bot size={20} aria-hidden /> : o?.name[0]}
        </button>
      ))}
    </div>
  )
}
