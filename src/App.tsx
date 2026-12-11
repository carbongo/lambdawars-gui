import { useEffect, useState, type ReactNode } from 'react'
import { Music, Power } from 'lucide-react'
import { Button } from './components/ui/Button'
import { Dialog } from './components/ui/Dialog'
import { Toasts } from './components/ui/Toasts'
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
import { GameScreen } from './features/match/GameScreen'
import { LoadingScreen } from './features/match/LoadingScreen'
import { ProfileScreen } from './features/profile/ProfileScreen'
import { ResultsScreen } from './features/results/ResultsScreen'
import { SavesScreen } from './features/saves/SavesScreen'
import { EventsScreen } from './features/events/EventsScreen'
import { WorkshopScreen } from './features/workshop/WorkshopScreen'
import { PublishScreen } from './features/workshop/PublishScreen'
import { MissionScreen } from './features/campaign/MissionScreen'
import { UnitGuideScreen } from './features/units/UnitGuideScreen'
import { units } from './data/units'
import { PlayScreen } from './features/play/PlayScreen'
import { SettingsScreen } from './features/settings/SettingsScreen'
import { SocialPanel } from './features/social/SocialPanel'
import { useSocial } from './features/social/useSocial'
import { startLobby } from './data/session'
import { useHashRoute, type Route } from './hooks/useHashRoute'
import { useHotkeys } from './hooks/useHotkeys'
import { useMusic } from './hooks/useMusic'
import { usePageActive } from './hooks/usePageActive'
import { useUiScale } from './hooks/useUiScale'
import { useUiSounds } from './hooks/useUiSounds'
import { cx } from './lib/cx'
import styles from './App.module.css'

export function App() {
  const [{ route, arg }, go, back] = useHashRoute()
  const social = useSocial(3)
  const [quitting, setQuitting] = useState(false)
  useUiScale()
  useUiSounds()
  const friendsOnline = friends.filter(f => f.presence !== 'offline').length
  const immersive = route === 'loading' || route === 'game'
  const active = usePageActive()
  const track = useMusic(tracks, active && !immersive)
  useEffect(() => void document.documentElement.toggleAttribute('data-idle', !active), [active])
  const launch = (start: string) => go('loading', start)

  useHotkeys({
    Enter: e => e.target === document.body && social.show('chat'),
    Escape: () => {
      if (immersive || document.querySelector(':popover-open, dialog[open]')) return
      if (social.tab) return social.close()
      back()
    },
  })

  const left: Hint[] = [
    { keyCap: 'Enter', label: 'Chat', detail: social.unread ? `${social.unread} new` : undefined, onClick: () => social.show('chat') },
    ...(track ? [{ icon: Music, label: track, quiet: true }] : []),
  ]
  const right: Hint[] = [
    { icon: DiscordIcon, label: 'Discord', detail: `${discord.online} online`, onClick: () => social.show('discord') },
    { keyCap: 'Esc', label: 'Back', hidden: route === 'home', onClick: back },
  ]

  const screens: Partial<Record<Route, ReactNode>> = {
    home: <HomeScreen spotlights={spotlights} onOpen={path => (location.hash = `/${path}`)} />,
    play: <PlayScreen onOpen={to => (location.hash = `/${to}`)} />,
    lobby: <LobbyScreen key={arg} arg={arg} onLeave={back} onInvite={() => social.show('friends')} onStart={lobby => (startLobby(`lobby-${arg}`, lobby), go('loading', `lobby-${arg}`, { replace: true }))} />,
    browse: <BrowseScreen onJoin={id => go('lobby', `join-${id}`)} />,
    factions: <FactionsScreen onPlay={() => go('play')} onLearn={faction => go('units', units.find(u => u.faction === faction)!.id)} />,
    settings: <SettingsScreen key={arg} initialTab={arg} />,
    saves: <SavesScreen onLoad={launch} />,
    mission: <MissionScreen arg={arg} onPick={id => go('mission', id, { replace: true })} onStart={id => launch(`mission-${id}`)} onMore={() => go('workshop', 'missions')} />,
    events: <EventsScreen arg={arg} onOpen={id => go('events', id, { replace: route === 'events' && !!arg })} onList={() => go('events', undefined, { replace: true })} />,
    workshop: (
      <WorkshopScreen
        key={arg}
        arg={arg}
        onPublish={id => go('publish', id)}
        onPlay={item => (item.kind === 'mission' ? go('mission', item.map.id) : go('lobby', `host-annihilation@${item.map.id}`))}
      />
    ),
    publish: <PublishScreen key={arg} arg={arg} onDone={() => go('workshop', 'mine', { replace: true })} />,
    units: <UnitGuideScreen arg={arg} onPick={id => go('units', id, { replace: true })} />,
    profile: <ProfileScreen onMatch={id => go('results', id)} />,
    results: (
      <ResultsScreen
        key={arg}
        arg={arg}
        onDone={() => (arg.startsWith('now') ? go('play', undefined, { replace: true }) : back())}
        onPlayAgain={m => go('lobby', `host-${m.mode}`)}
      />
    ),
    loading: <LoadingScreen key={arg} arg={arg} onReady={() => go('game', arg, { replace: true })} />,
    game: (
      <GameScreen
        key={arg}
        arg={arg}
        onSettings={() => go('settings')}
        onLoad={start => go('loading', start, { replace: true })}
        onResults={id => go('results', id, { replace: true })}
        onQuit={() => go('play', undefined, { replace: true })}
      />
    ),
  }

  return (
    <div className={cx(styles.app, immersive && styles.immersive)}>
      <TopNav
        route={route}
        onNavigate={go}
        player={player}
        stats={liveStats}
        friendsOnline={friendsOnline}
        onFriends={() => social.show('friends')}
        onExit={() => setQuitting(true)}
        onProfile={() => go('profile')}
      />
      <main className={styles.main}>{screens[route] ?? screens.home}</main>
      <HintBar left={left} right={right} />
      <SocialPanel social={social} playerName={player.name} friends={friends} chat={chat} discord={discord} />
      <Toasts />
      <Dialog
        open={quitting}
        icon={Power}
        title="Leave Lambda Wars?"
        onClose={() => setQuitting(false)}
        actions={
          <>
            <Button variant="outline" label="Stay" onClick={() => setQuitting(false)} />
            <Button variant="cta" label="Quit game" onClick={() => setQuitting(false)} />
          </>
        }
      >
        Your settings are saved. See you on the battlefield.
      </Dialog>
    </div>
  )
}
