import type { ReactNode } from 'react'
import styles from './SectionLabel.module.css'

export function SectionLabel({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <h3 className={styles.label}>
      <span>{children}</span>
      {aside && <span className={styles.aside}>{aside}</span>}
    </h3>
  )
}
