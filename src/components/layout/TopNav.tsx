import { Bell, House, Settings, Users } from 'lucide-react'
import logoIcon from '../../assets/logo-icon.png'
import type { LiveStats } from '../../data/types'
import type { Route } from '../../hooks/useHashRoute'
import { cx } from '../../lib/cx'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { LiveDot } from '../ui/LiveDot'
import styles from './TopNav.module.css'

const sections = ['Factions', 'Events', 'Workshop']
const format = new Intl.NumberFormat('en').format

type TopNavProps = {
  route: Route
  onNavigate: (route: Route) => void
  player: { name: string; avatar?: string }
  stats: LiveStats
  friendsOnline: number
  onFriends: () => void
}

export function TopNav({ route, onNavigate, player, stats, friendsOnline, onFriends }: TopNavProps) {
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
          <button key={s} type="button" className={styles.link}>
            {s}
          </button>
        ))}
      </nav>

      <button type="button" className={cx(styles.play, route === 'play' && styles.active)} onClick={() => onNavigate('play')}>
        <img src={logoIcon} alt="" />
        Play
      </button>

      <div className={styles.right}>
        <span className={styles.live}>
          <LiveDot /> <b>{format(stats.playersOnline)}</b> playing
        </span>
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
