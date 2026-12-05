import { cx } from '../../lib/cx'
import type { Icon } from './icon'
import styles from './Tabs.module.css'

export type Tab<T extends string> = { id: T; label: string; icon: Icon; badge?: number }

type TabsProps<T extends string> = { tabs: Tab<T>[]; value: T; onChange: (id: T) => void }

export function Tabs<T extends string>({ tabs, value, onChange }: TabsProps<T>) {
  return (
    <div role="tablist" className={styles.tabs}>
      {tabs.map(({ id, label, icon: IconSvg, badge }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={id === value}
          className={cx(styles.tab, id === value && styles.active)}
          onClick={() => onChange(id)}
        >
          <IconSvg size={16} aria-hidden />
          {label}
          {!!badge && <span className={styles.badge}>{badge}</span>}
        </button>
      ))}
    </div>
  )
}
