import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import type { Icon } from './icon'
import styles from './ArtCard.module.css'

type ArtCardProps = {
  image: string
  title: string
  layout: 'tile' | 'tab' | 'card'
  eyebrow?: string
  summary?: string
  icon?: Icon
  selected?: boolean
  featured?: boolean
  onClick?: () => void
  children?: ReactNode
}

export function ArtCard({ image, title, layout, eyebrow, summary, icon: IconSvg, selected, featured, onClick, children }: ArtCardProps) {
  return (
    <button
      type="button"
      className={cx(styles.card, styles[layout], selected && styles.selected, featured && styles.featured)}
      aria-pressed={layout === 'card' ? undefined : selected}
      onClick={onClick}
    >
      <span className={styles.art} style={{ backgroundImage: `url(${image})` }} />
      <span className={styles.text}>
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <span className={styles.title}>
          {IconSvg && <IconSvg size={20} aria-hidden />}
          {title}
        </span>
        {summary && <span className={styles.summary}>{summary}</span>}
      </span>
      <span className={styles.glare} />
      {children}
    </button>
  )
}
