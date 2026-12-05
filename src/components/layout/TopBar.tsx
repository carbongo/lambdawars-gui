import { Package, Power, Settings } from 'lucide-react'
import logo from '../../assets/lw-logo.png'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import styles from './TopBar.module.css'

type TopBarProps = { player: { name: string; avatar?: string } }

export function TopBar({ player }: TopBarProps) {
  return (
    <header className={styles.bar}>
      <img src={logo} alt="Lambda Wars" className={styles.logo} />
      <nav className={styles.actions}>
        <Button variant="quiet" icon={Package} label="Workshop" />
        <span className={styles.divider} />
        <button type="button" className={styles.profile}>
          <span className={styles.name}>{player.name}</span>
          <Avatar name={player.name} src={player.avatar} size={36} />
        </button>
        <Button icon={Settings} label="Settings" />
        <Button icon={Power} label="Quit game" />
      </nav>
    </header>
  )
}
