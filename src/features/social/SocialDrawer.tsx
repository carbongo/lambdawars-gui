import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '../../components/ui/Button'
import { Panel } from '../../components/ui/Panel'
import { Tabs, type Tab } from '../../components/ui/Tabs'
import { cx } from '../../lib/cx'
import type { SocialTab } from './types'
import styles from './SocialDrawer.module.css'

type SocialDrawerProps = {
  tabs: Tab<SocialTab>[]
  tab: SocialTab | null
  onTab: (tab: SocialTab) => void
  onClose: () => void
  children: ReactNode
}

export function SocialDrawer({ tabs, tab, onTab, onClose, children }: SocialDrawerProps) {
  const open = tab !== null

  return (
    <>
      <div className={cx(styles.scrim, open && styles.open)} onClick={onClose} aria-hidden />
      <Panel as="aside" aria-label="Social" aria-hidden={!open} inert={!open} className={cx(styles.drawer, open && styles.open)}>
        <div className={styles.head}>
          <Tabs tabs={tabs} value={tab ?? 'friends'} onChange={onTab} />
          <Button icon={X} label="Close" onClick={onClose} className={styles.close} />
        </div>
        <div className={styles.body}>{children}</div>
      </Panel>
    </>
  )
}
