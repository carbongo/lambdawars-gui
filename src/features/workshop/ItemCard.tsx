import { Check, Plus, ThumbsUp, Users } from 'lucide-react'
import type { WorkshopItem } from '../../data/workshop'
import { cx } from '../../lib/cx'
import styles from './ItemCard.module.css'

type ItemCardProps = { item: WorkshopItem; added: boolean; selected?: boolean; onSelect?: () => void; onToggle?: () => void; preview?: boolean }

export function ItemCard({ item, added, selected, onSelect, onToggle, preview }: ItemCardProps) {
  return (
    <div className={cx(styles.card, selected && styles.selected, preview && styles.still)}>
      <button type="button" className={styles.open} onClick={onSelect} aria-label={item.title} tabIndex={preview ? -1 : undefined} />
      <span className={styles.art} style={{ backgroundImage: `url(${item.preview})` }} />
      {item.kind === 'mission' && <span className={styles.kind}>Mission</span>}
      {!preview && !item.mine && (
        <button type="button" className={cx(styles.add, added && styles.added)} onClick={onToggle} title={added ? 'Remove from my maps' : 'Add to my maps'}>
          {added ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
          <span>{added ? 'Added' : 'Add'}</span>
        </button>
      )}
      <span className={styles.text}>
        <b>{item.title || 'Your map'}</b>
        <small>by {item.author}</small>
        <span className={styles.meta}>
          {item.votes > 0 ? (
            <span>
              <ThumbsUp size={14} aria-hidden /> {item.rating}%
            </span>
          ) : (
            <span>New</span>
          )}
          {item.kind === 'map' && (
            <span>
              <Users size={14} aria-hidden /> {item.map.spots.length}
            </span>
          )}
        </span>
      </span>
    </div>
  )
}
