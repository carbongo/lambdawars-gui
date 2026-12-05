import { Volume2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { DiscordIcon } from '../../components/ui/DiscordIcon'
import { LiveDot } from '../../components/ui/LiveDot'
import { PersonRow } from '../../components/ui/PersonRow'
import { SectionLabel } from '../../components/ui/SectionLabel'
import type { DiscordServer } from '../../data/types'
import styles from './DiscordPanel.module.css'

export function DiscordPanel({ server }: { server: DiscordServer }) {
  return (
    <>
      <header className={styles.server}>
        <span className={styles.logo}>
          <DiscordIcon size={30} />
        </span>
        <span className={styles.info}>
          <span className={styles.name}>{server.name}</span>
          <span className={styles.online}>
            <LiveDot /> {server.online} online
          </span>
        </span>
        <Button variant="accent" label="Join" onClick={() => open(server.invite)} />
      </header>

      <SectionLabel>Voice</SectionLabel>
      {server.voice.map(channel => (
        <div key={channel.id}>
          <p className={styles.channel}>
            <Volume2 size={16} aria-hidden /> {channel.name}
          </p>
          <ul className={styles.members}>
            {channel.members.map(m => (
              <PersonRow key={m.id} person={m} compact />
            ))}
          </ul>
        </div>
      ))}

      <SectionLabel aside={server.members.length}>Online</SectionLabel>
      <ul>
        {server.members.map(m => (
          <PersonRow key={m.id} person={m} />
        ))}
      </ul>
    </>
  )
}
