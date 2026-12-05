import { Bell, House, Settings, Users, Volume2, VolumeX } from 'lucide-react'
import type { LiveStats } from '../../data/types'
import type { Route } from '../../hooks/useHashRoute'
import { cx } from '../../lib/cx'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { LiveDot } from '../ui/LiveDot'
import { Logo } from '../ui/Logo'
import styles from './TopNav.module.css'

const sections: { label: string; route?: Route }[] = [{ label: 'Factions', route: 'factions' }, { label: 'Events' }, { label: 'Workshop' }]
const format = new Intl.NumberFormat('en').format

type TopNavProps = {
  route: Route
  onNavigate: (route: Route) => void
  player: { name: string; avatar?: string }
  stats: LiveStats
  friendsOnline: number
  onFriends: () => void
  music: { muted: boolean; track: string | null; toggle: () => void }
}

export function TopNav({ route, onNavigate, player, stats, friendsOnline, onFriends, music }: TopNavProps) {
  return (
    <header className={styles.nav}>
      <nav className={styles.left}>
        <button
          type="button"
          aria-label="Home"
          className={cx(styles.home, route === 'home' && styles.active)}
          onClick={() => onNavigate('home')}
        >
          <House size={22} />
        </button>
        {sections.map(s => (
          <button
            key={s.label}
            type="button"
            className={cx(styles.link, s.route && s.route === route && styles.current)}
            onClick={s.route && (() => onNavigate(s.route!))}
          >
            {s.label}
          </button>
        ))}
      </nav>

      <button type="button" className={cx(styles.play, route === 'play' && styles.active)} onClick={() => onNavigate('play')}>
        <Logo size={52} />
        Play
      </button>

      <div className={styles.right}>
        <span className={styles.live}>
          <LiveDot /> <b>{format(stats.playersOnline)}</b> playing
        </span>
        <Button
          icon={music.muted ? VolumeX : Volume2}
          label={music.muted ? 'Unmute music' : `Mute music${music.track ? ` · ${music.track}` : ''}`}
          onClick={music.toggle}
        />
        <Button icon={Users} label="Friends" badge={friendsOnline} onClick={onFriends} />
        <Button icon={Bell} label="Notifications" />
        <button type="button" className={styles.profile} title={player.name}>
          <Avatar name={player.name} src={player.avatar} size={40} />
        </button>
        <Button icon={Settings} label="Settings" />
      </div>
    </header>
  )
}
