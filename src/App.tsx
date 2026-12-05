import { Music } from 'lucide-react'
import { HintBar } from './components/layout/HintBar'
import { TopNav } from './components/layout/TopNav'
import { DiscordIcon } from './components/ui/DiscordIcon'
import type { Hint } from './components/ui/KeyHint'
import { chat, discord, friends, liveStats, player, spotlights } from './data/mock'
import { tracks } from './data/music'
import { FactionsScreen } from './features/factions/FactionsScreen'
import { BrowseScreen } from './features/browse/BrowseScreen'
import { HomeScreen } from './features/home/HomeScreen'
import { LobbyScreen } from './features/lobby/LobbyScreen'
import { PlayScreen } from './features/play/PlayScreen'
import { SocialPanel } from './features/social/SocialPanel'
import { useSocial } from './features/social/useSocial'
import { useHashRoute } from './hooks/useHashRoute'
import { useHotkeys } from './hooks/useHotkeys'
import { useMusic } from './hooks/useMusic'
import { useUiScale } from './hooks/useUiScale'
import { useUiSounds } from './hooks/useUiSounds'
import styles from './App.module.css'

export function App() {
  const [{ route, arg }, go] = useHashRoute()
  const back = () => go(route === 'lobby' || route === 'browse' ? 'play' : 'home')
  const social = useSocial(3)
  const track = useMusic(tracks)
  useUiScale()
  useUiSounds()
  const friendsOnline = friends.filter(f => f.presence !== 'offline').length

  useHotkeys({
    Enter: e => e.target === document.body && social.show('chat'),
    Escape: () => (social.tab ? social.close() : document.querySelector(':popover-open') ? undefined : back()),
  })

  const left: Hint[] = [
    { keyCap: 'Enter', label: 'Chat', detail: social.unread ? `${social.unread} new` : undefined, onClick: () => social.show('chat') },
    ...(track ? [{ icon: Music, label: track, quiet: true }] : []),
  ]
  const right: Hint[] = [
    { icon: DiscordIcon, label: 'Discord', detail: `${discord.online} online`, onClick: () => social.show('discord') },
    { keyCap: 'Esc', label: 'Back', hidden: route === 'home', onClick: back },
  ]

  const screens = {
    home: <HomeScreen spotlights={spotlights} onNavigate={go} />,
    play: <PlayScreen onOpen={to => (location.hash = `/${to}`)} />,
    lobby: <LobbyScreen key={arg} arg={arg} onLeave={back} onInvite={() => social.show('friends')} />,
    browse: <BrowseScreen onJoin={id => go('lobby', `join-${id}`)} />,
    factions: <FactionsScreen onPlay={() => go('play')} />,
  }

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
      <main className={styles.main}>{screens[route]}</main>
      <HintBar left={left} right={right} />
      <SocialPanel social={social} playerName={player.name} friends={friends} chat={chat} discord={discord} />
    </div>
  )
}
