import { MessagesSquare } from 'lucide-react'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { DiscordIcon } from '../../components/ui/DiscordIcon'
import { Panel } from '../../components/ui/Panel'
import type { Person } from '../../data/types'
import { cx } from '../../lib/cx'
import type { SocialTab } from './types'
import styles from './SocialRail.module.css'

const SHOWN = 4

type SocialRailProps = {
  online: Person[]
  unread: number
  discordOnline: number
  active: SocialTab | null
  onOpen: (tab: SocialTab) => void
}

export function SocialRail({ online, unread, discordOnline, active, onOpen }: SocialRailProps) {
  const extra = online.length - SHOWN

  return (
    <Panel as="nav" aria-label="Social" className={cx(styles.rail, active && styles.hidden)}>
      <button type="button" className={styles.friends} title="Friends" onClick={() => onOpen('friends')}>
        {online.slice(0, SHOWN).map(f => (
          <Avatar key={f.id} name={f.name} src={f.avatar} presence={f.presence} size={36} />
        ))}
        {extra > 0 && <span className={styles.more}>+{extra}</span>}
      </button>
      <span className={styles.divider} />
      <Button icon={MessagesSquare} label="Chat" badge={unread || undefined} onClick={() => onOpen('chat')} />
      <div className={styles.discord}>
        <Button icon={DiscordIcon} label="Discord" onClick={() => onOpen('discord')} />
        <span className={styles.count}>{discordOnline}</span>
      </div>
    </Panel>
  )
}
