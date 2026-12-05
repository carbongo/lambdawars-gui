import { Play } from 'lucide-react'
import { Panel } from '../../components/ui/Panel'
import type { LastGame } from '../../data/types'
import styles from './ContinueCard.module.css'

export function ContinueCard({ game }: { game: LastGame }) {
  return (
    <Panel as="button" type="button" interactive className={styles.card}>
      <img src={game.image} alt="" className={styles.thumb} />
      <span className={styles.text}>
        <span className={styles.eyebrow}>Continue · {game.kind}</span>
        <span className={styles.title}>{game.title}</span>
        <span className={styles.detail}>{game.detail}</span>
      </span>
      <span className={styles.go}>
        <Play size={18} fill="currentColor" aria-hidden />
      </span>
    </Panel>
  )
}
