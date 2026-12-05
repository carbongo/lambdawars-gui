import { useState } from 'react'
import { Panel } from '../../components/ui/Panel'
import type { NewsItem } from '../../data/types'
import { useRotation } from '../../hooks/useRotation'
import { cx } from '../../lib/cx'
import styles from './NewsCard.module.css'

export function NewsCard({ items }: { items: NewsItem[] }) {
  const [hovered, setHovered] = useState(false)
  const [index, setIndex] = useRotation(items.length, 7000, hovered)
  const item = items[index]

  return (
    <Panel
      as="article"
      className={styles.card}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className={styles.media}>
        {items.map((n, i) => (
          <img key={n.id} src={n.image} alt="" className={cx(styles.image, i === index && styles.shown)} />
        ))}
        <span className={styles.tag}>{item.tag}</span>
      </div>
      <a href="#" key={item.id} className={styles.body}>
        <span className={styles.title}>{item.title}</span>
        <span className={styles.summary}>{item.summary}</span>
      </a>
      <div className={styles.dots}>
        {items.map((n, i) => (
          <button
            key={n.id}
            type="button"
            aria-label={n.title}
            className={cx(styles.dot, i === index && styles.current)}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </Panel>
  )
}
