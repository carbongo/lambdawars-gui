import { KeyHint, type Hint } from '../ui/KeyHint'
import styles from './HintBar.module.css'

export function HintBar({ left, right }: { left: Hint[]; right: Hint[] }) {
  return (
    <footer className={styles.bar}>
      {[left, right].map((hints, i) => (
        <div key={i} className={styles.group}>
          {hints.map(h => (
            <KeyHint key={h.label} {...h} />
          ))}
        </div>
      ))}
    </footer>
  )
}
