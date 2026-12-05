import { Panel } from '../components/ui/Panel'
import { useHotkeys } from '../hooks/useHotkeys'
import { cx } from '../lib/cx'
import { themes, type ThemeId } from '../theme/themes'
import styles from './ThemeSwitcher.module.css'

type ThemeSwitcherProps = { value: ThemeId; onChange: (id: ThemeId) => void }

export function ThemeSwitcher({ value, onChange }: ThemeSwitcherProps) {
  useHotkeys(Object.fromEntries(themes.map((t, i) => [String(i + 1), () => onChange(t.id)])))

  return (
    <Panel className={styles.switcher} role="radiogroup" aria-label="Style">
      {themes.map((t, i) => (
        <button
          key={t.id}
          type="button"
          role="radio"
          aria-checked={t.id === value}
          className={cx(styles.option, t.id === value && styles.active)}
          onClick={() => onChange(t.id)}
        >
          <kbd>{i + 1}</kbd> {t.label}
        </button>
      ))}
    </Panel>
  )
}
