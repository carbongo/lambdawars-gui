import { Music } from 'lucide-react'
import { useState } from 'react'
import { HintBar } from './components/layout/HintBar'
import { TopNav } from './components/layout/TopNav'
import { DiscordIcon } from './components/ui/DiscordIcon'
import type { Hint } from './components/ui/KeyHint'
import { chat, discord, friends, liveStats, player, spotlights } from './data/mock'
import { tracks } from './data/music'
import { FactionsScreen } from './features/factions/FactionsScreen'
import { HomeScreen } from './features/home/HomeScreen'
import { Intro } from './features/intro/Intro'
import { PlayScreen } from './features/play/PlayScreen'
import { SocialPanel } from './features/social/SocialPanel'
import { useSocial } from './features/social/useSocial'
import { useHashRoute } from './hooks/useHashRoute'
import { useHotkeys } from './hooks/useHotkeys'
import { useMusic } from './hooks/useMusic'
import { useUiScale } from './hooks/useUiScale'
import styles from './App.module.css'

export function App() {
  const [route, go] = useHashRoute()
  const [started, setStarted] = useState(false)
  const social = useSocial(3)
  const music = useMusic(tracks)
  useUiScale()
  const friendsOnline = friends.filter(f => f.presence !== 'offline').length

  useHotkeys({
    Enter: e => started && e.target === document.body && social.show('chat'),
    Escape: () => (social.tab ? social.close() : go('home')),
  })

  const left: Hint[] = [
    { keyCap: 'Enter', label: 'Chat', detail: social.unread ? `${social.unread} new` : undefined, onClick: () => social.show('chat') },
    ...(music.track && !music.muted ? [{ icon: Music, label: music.track, quiet: true, onClick: music.toggle }] : []),
  ]
  const right: Hint[] = [
    { icon: DiscordIcon, label: 'Discord', detail: `${discord.online} online`, onClick: () => social.show('discord') },
    { label: 'Exit game', boxed: true },
    { keyCap: 'Esc', label: 'Back', hidden: route === 'home', onClick: () => go('home') },
  ]

  const screens = {
    home: <HomeScreen spotlights={spotlights} onNavigate={go} />,
    play: <PlayScreen />,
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
        music={music}
      />
      <main className={styles.main}>{screens[route]}</main>
      <HintBar left={left} right={right} />
      <SocialPanel social={social} playerName={player.name} friends={friends} chat={chat} discord={discord} />
      {!started && (
        <Intro
          onStart={() => {
            music.start()
            setTimeout(() => setStarted(true), 900)
          }}
        />
      )}
    </div>
  )
}
