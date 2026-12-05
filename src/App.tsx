import { HintBar } from './components/layout/HintBar'
import { TopNav } from './components/layout/TopNav'
import { DiscordIcon } from './components/ui/DiscordIcon'
import type { Hint } from './components/ui/KeyHint'
import { chat, discord, friends, liveStats, player, spotlights } from './data/mock'
import { ThemeSwitcher } from './dev/ThemeSwitcher'
import { HomeScreen } from './features/home/HomeScreen'
import { PlayScreen } from './features/play/PlayScreen'
import { SocialPanel } from './features/social/SocialPanel'
import { useSocial } from './features/social/useSocial'
import { useHashRoute } from './hooks/useHashRoute'
import { useHotkeys } from './hooks/useHotkeys'
import { useTheme } from './theme/useTheme'
import styles from './App.module.css'

export function App() {
  const [theme, setTheme] = useTheme()
  const [route, go] = useHashRoute()
  const social = useSocial(3)
  const friendsOnline = friends.filter(f => f.presence !== 'offline').length

  useHotkeys({
    Enter: e => e.target === document.body && social.show('chat'),
    Escape: () => (social.tab ? social.close() : go('home')),
  })

  const right: Hint[] = [
    { icon: DiscordIcon, label: 'Discord', detail: `${discord.online} online`, onClick: () => social.show('discord') },
    { label: 'Exit game', boxed: true },
    ...(route === 'home' ? [] : [{ keyCap: 'Esc', label: 'Back', onClick: () => go('home') }]),
  ]

  return (
    <div className={styles.app}>
      <TopNav
        route={route}
        onNavigate={go}
        player={player}
        stats={liveStats}
        friendsOnline={friendsOnline}
        onFriends={() => social.show('friends')}
      />
      <main className={styles.main}>
        {route === 'play' ? <PlayScreen /> : <HomeScreen spotlights={spotlights} onPlay={() => go('play')} />}
      </main>
      <HintBar
        left={[{ keyCap: 'Enter', label: 'Chat', detail: social.unread ? `${social.unread} new` : undefined, onClick: () => social.show('chat') }]}
        right={right}
      />
      <SocialPanel social={social} playerName={player.name} friends={friends} chat={chat} discord={discord} />
      <ThemeSwitcher value={theme} onChange={setTheme} />
    </div>
  )
}
