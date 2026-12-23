import { Suspense, useEffect, useState, type ReactNode } from 'react'
import { Music, Power, VolumeX } from 'lucide-react'
import { Button } from './components/ui/Button'
import { Dialog } from './components/ui/Dialog'
import { Toasts } from './components/ui/Toasts'
import { HintBar } from './components/layout/HintBar'
import { TopNav } from './components/layout/TopNav'
import { DiscordIcon } from './components/ui/DiscordIcon'
import type { Hint } from './components/ui/KeyHint'
import { chat, discord, friends, liveStats, player, spotlights } from './data/mock'
import { tracks } from './data/music'
import { HomeScreen } from './features/home/HomeScreen'
import { units } from './data/units'
import { SocialPanel } from './features/social/SocialPanel'
import { useSocial } from './features/social/useSocial'
import { startLobby } from './data/session'
import { useHashRoute, type Route } from './hooks/useHashRoute'
import { useHotkeys } from './hooks/useHotkeys'
import { useArrowNavigation } from './hooks/useArrowNavigation'
import { useIdle } from './hooks/useIdle'
import { useMusic } from './hooks/useMusic'
import { settings, useSettings } from './features/settings/store'
import { usePageActive } from './hooks/usePageActive'
import { useUiScale } from './hooks/useUiScale'
import { useUiSounds } from './hooks/useUiSounds'
import { cx } from './lib/cx'
import styles from './App.module.css'
import { preloadScreens, screen } from './lib/screen'

const LooksScreen = screen(() => import('./features/looks/LooksScreen').then(m => m.LooksScreen))
const FactionsScreen = screen(() => import('./features/factions/FactionsScreen').then(m => m.FactionsScreen))
const BrowseScreen = screen(() => import('./features/browse/BrowseScreen').then(m => m.BrowseScreen))
const LobbyScreen = screen(() => import('./features/lobby/LobbyScreen').then(m => m.LobbyScreen))
const GameScreen = screen(() => import('./features/match/GameScreen').then(m => m.GameScreen))
const LoadingScreen = screen(() => import('./features/match/LoadingScreen').then(m => m.LoadingScreen))
const ProfileScreen = screen(() => import('./features/profile/ProfileScreen').then(m => m.ProfileScreen))
const ResultsScreen = screen(() => import('./features/results/ResultsScreen').then(m => m.ResultsScreen))
const SavesScreen = screen(() => import('./features/saves/SavesScreen').then(m => m.SavesScreen))
const EventsScreen = screen(() => import('./features/events/EventsScreen').then(m => m.EventsScreen))
const WorkshopScreen = screen(() => import('./features/workshop/WorkshopScreen').then(m => m.WorkshopScreen))
const PublishScreen = screen(() => import('./features/workshop/PublishScreen').then(m => m.PublishScreen))
const MissionScreen = screen(() => import('./features/campaign/MissionScreen').then(m => m.MissionScreen))
const UnitGuideScreen = screen(() => import('./features/units/UnitGuideScreen').then(m => m.UnitGuideScreen))
const PlayScreen = screen(() => import('./features/play/PlayScreen').then(m => m.PlayScreen))
const SettingsScreen = screen(() => import('./features/settings/SettingsScreen').then(m => m.SettingsScreen))

export function App() {
  const [{ route, arg }, go, back] = useHashRoute()
  const social = useSocial(3)
  const [quitting, setQuitting] = useState(false)
  useUiScale()
  useArrowNavigation()
  useUiSounds()
  const friendsOnline = friends.filter(f => f.presence !== 'offline').length
  const immersive = route === 'loading' || route === 'game' || route === 'looks'
  const active = usePageActive()
  const track = useMusic(tracks, active && (route === 'looks' ? !/^(loading|game)/.test(arg) : !immersive))
  const musicOn = useSettings().values.musicon !== false
  useIdle(active)
  useEffect(() => void requestIdleCallback(preloadScreens, { timeout: 3000 }), [])
  const launch = (start: string) => go('loading', start)

  useHotkeys({
    Enter: e => e.target === document.body && !immersive && (e.preventDefault(), social.openChat()),
    Escape: () => {
      if (immersive || document.querySelector(':popover-open, dialog[open]')) return
      if (social.chat) return social.closeChat()
      if (social.tab) return social.close()
      back()
    },
  })

  const left: Hint[] = [
    { keyCap: 'Enter', label: 'Chat', detail: social.unread ? `${social.unread} new` : undefined, onClick: social.openChat },
    ...(track
      ? [
          musicOn
            ? { icon: Music, label: track, quiet: true, onClick: () => settings.set({ musicon: false }) }
            : { icon: VolumeX, label: 'Music off', quiet: true, onClick: () => settings.set({ musicon: true }) },
        ]
      : []),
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
    factions: <FactionsScreen onLearn={faction => go('units', units.find(u => u.faction === faction)!.id)} />,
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

  if (route === 'looks')
    return (
      <div className={cx(styles.app, styles.immersive)}>
        <main className={styles.main}>
          <Suspense>
            <LooksScreen arg={arg} playing={active} track={track ?? undefined} />
          </Suspense>
        </main>
      </div>
    )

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
      <main className={styles.main}>
        <Suspense>{screens[route] ?? screens.home}</Suspense>
      </main>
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
