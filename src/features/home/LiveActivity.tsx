import { LiveDot } from '../../components/ui/LiveDot'
import type { LiveStats } from '../../data/types'
import styles from './LiveActivity.module.css'

const format = new Intl.NumberFormat('en').format

export function LiveActivity({ stats }: { stats: LiveStats }) {
  const items = [
    [stats.playersOnline, 'playing now'],
    [stats.openGames, 'open games'],
    [stats.needPlayers, 'need players'],
  ] as const

  return (
    <p className={styles.live}>
      <LiveDot />
      {items.map(([value, label]) => (
        <span key={label} className={styles.item}>
          <b>{format(value)}</b> {label}
        </span>
      ))}
    </p>
  )
}
