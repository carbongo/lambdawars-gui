import { cx } from '../../lib/cx'
import type { Icon } from './icon'
import styles from './KeyHint.module.css'

export type Hint = { label: string; keyCap?: string; icon?: Icon; detail?: string; boxed?: boolean; onClick?: () => void }

export function KeyHint({ label, keyCap, icon: IconSvg, detail, boxed, onClick }: Hint) {
  return (
    <button type="button" className={cx(styles.hint, boxed && styles.boxed)} onClick={onClick}>
      {keyCap && <kbd className={styles.key}>{keyCap}</kbd>}
      {IconSvg && <IconSvg size={18} aria-hidden />}
      <span>{label}</span>
      {detail && <span className={styles.detail}>{detail}</span>}
    </button>
  )
}
