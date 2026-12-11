import type { GameMap } from '../../data/game'
import styles from './MapPreview.module.css'

export function MapPreview({ map, className, spots = true }: { map: GameMap; className?: string; spots?: boolean }) {
  return (
    <div className={`${styles.preview} ${className ?? ''}`}>
      <img src={map.image} alt="" />
      {spots &&
        map.spots.map((s, i) => (
        <span key={i} className={styles.spot} style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, animationDelay: `${i * 60}ms` }}>
          {i + 1}
        </span>
      ))}
    </div>
  )
}
