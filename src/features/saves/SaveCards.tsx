import { Plus, Zap } from 'lucide-react'
import { when, type Save } from '../../data/saves'
import styles from './SaveCards.module.css'

type SaveCardsProps = { saves: Save[]; onPick: (save: Save) => void; onNew?: () => void; newImage?: string }

export function SaveCards({ saves, onPick, onNew, newImage }: SaveCardsProps) {
  return (
    <div className={styles.grid}>
      {onNew && (
        <button type="button" className={`${styles.card} ${styles.new}`} onClick={onNew}>
          <span className={styles.art} style={{ backgroundImage: `url(${newImage})` }} />
          <span className={styles.plus}>
            <Plus size={34} aria-hidden />
          </span>
          <span className={styles.text}>
            <b>New save</b>
            <small>Keep this moment</small>
          </span>
        </button>
      )}
      {saves.map(s => (
        <button key={s.id} type="button" className={styles.card} onClick={() => onPick(s)}>
          <span className={styles.art} style={{ backgroundImage: `url(${s.image})` }} />
          {s.quick && (
            <span className={styles.quick}>
              <Zap size={13} aria-hidden /> Quick save
            </span>
          )}
          <span className={styles.text}>
            <b>{s.title}</b>
            <small>{s.detail}</small>
            <small className={styles.when}>{when(s.date)}</small>
          </span>
        </button>
      ))}
    </div>
  )
}
