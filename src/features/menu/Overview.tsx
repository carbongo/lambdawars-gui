import type { GameMap } from '../../data/game'
import s from './Overview.module.css'

/** A map from above with its start spots. */
export function Overview({ map, size, spots = true }: { map: GameMap; size: number; spots?: boolean }) {
  return (
    <div className={s.overview} style={{ width: size, height: size }}>
      <img src={map.image} alt={`${map.name} from above`} />
      {spots &&
        map.spots.map((x, i) => <i key={i} style={{ left: `${x.x * 100}%`, top: `${x.y * 100}%` }} />)}
    </div>
  )
}
