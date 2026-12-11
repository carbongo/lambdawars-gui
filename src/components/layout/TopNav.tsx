import { House, Power, Settings, Users } from 'lucide-react'
import type { LiveStats } from '../../data/types'
import type { Route } from '../../hooks/useHashRoute'
import { cx } from '../../lib/cx'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { LiveDot } from '../ui/LiveDot'
import { Logo } from '../ui/Logo'
import styles from './TopNav.module.css'

const sections: { label: string; route?: Route }[] = [{ label: 'Factions', route: 'factions' }, { label: 'Events', route: 'events' }, { label: 'Workshop', route: 'workshop' }]
const format = new Intl.NumberFormat('en').format

type TopNavProps = {
  route: Route
  onNavigate: (route: Route) => void
  player: { name: string; avatar?: string }
  stats: LiveStats
  friendsOnline: number
  onFriends: () => void
  onExit: () => void
  onProfile: () => void
}

export function TopNav({ route, onNavigate, player, stats, friendsOnline, onFriends, onExit, onProfile }: TopNavProps) {
  const inPlay = route === 'play' || route === 'lobby' || route === 'browse'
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

      <button type="button" className={cx(styles.play, inPlay && styles.active)} onClick={() => onNavigate('play')}>
        <Logo size={50} tone={inPlay ? 'light' : 'ember'} />
        <span>Play</span>
      </button>

      <div className={styles.right}>
        <span className={styles.live}>
          <LiveDot /> <b>{format(stats.playersOnline)}</b> <span className={styles.liveLabel}>playing</span>
        </span>
        <Button icon={Users} label="Friends" badge={friendsOnline} onClick={onFriends} />
        <button type="button" className={cx(styles.profile, route === 'profile' && styles.on)} title={player.name} onClick={onProfile}>
          <Avatar name={player.name} src={player.avatar} size={40} />
        </button>
        <Button icon={Settings} label="Settings" className={cx(route === 'settings' && styles.on)} onClick={() => onNavigate('settings')} />
        <Button icon={Power} label="Exit game" onClick={onExit} />
      </div>
    </header>
  )
}
