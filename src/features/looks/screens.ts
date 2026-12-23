import type { ComponentType } from 'react'
import { Browse } from './screens/Browse'
import { Factions } from './screens/Factions'
import { Game } from './screens/Game'
import { Loading } from './screens/Loading'
import { Lobby } from './screens/Lobby'
import { MainMenu } from './screens/MainMenu'
import { Mission } from './screens/Mission'
import { News } from './screens/News'
import { Play } from './screens/Play'
import { Profile } from './screens/Profile'
import { Publish } from './screens/Publish'
import { Results } from './screens/Results'
import { Saves } from './screens/Saves'
import { Settings } from './screens/Settings'
import { Units } from './screens/Units'
import { Workshop } from './screens/Workshop'

export type Look = {
  route: string
  name: string
  idea: string
  Screen: ComponentType<{ arg: string }>
  /** what the gallery opens it with */
  sample?: string
  /** the top bar item it belongs to */
  section?: string
  /** where Back leads when nothing was open before it */
  parent?: string
  /** covers the top bar */
  full?: boolean
  /** another argument is another visit, not a choice inside the screen */
  keyed?: boolean
}

export const looks: Look[] = [
  { route: 'home', name: 'Main menu', idea: 'Press Play to walk through', Screen: MainMenu },
  { route: 'play', name: 'Play', idea: 'Pick a mode to open it', Screen: Play, section: 'play', parent: 'home' },
  { route: 'factions', name: 'Factions', idea: 'Two sides, told apart at a glance', Screen: Factions, section: 'factions', parent: 'home' },
  { route: 'events', name: 'News', idea: 'The list stays beside what you read', Screen: News, section: 'events', parent: 'home' },
  { route: 'workshop', name: 'Workshop', idea: 'Maps and missions made by players', Screen: Workshop, section: 'workshop', parent: 'home', keyed: true },
  { route: 'settings', name: 'Settings', idea: 'Point at a setting to see what it does', Screen: Settings, section: 'settings', parent: 'home' },
  { route: 'browse', name: 'Browse games', idea: 'Who is playing what, and where', Screen: Browse, section: 'play', parent: 'play' },
  { route: 'lobby', name: 'Set up a game', idea: 'Rules and players in tabs, the map beside them', Screen: Lobby, sample: 'host-annihilation', section: 'play', parent: 'play', keyed: true },
  { route: 'mission', name: 'Campaign', idea: 'The story, the goals and how hard', Screen: Mission, sample: 'sp_radio_tower', section: 'play', parent: 'play' },
  { route: 'saves', name: 'Saved games', idea: 'Pick up where you left off', Screen: Saves, section: 'play', parent: 'play' },
  { route: 'units', name: 'Unit guide', idea: 'Every unit, what it beats and what beats it', Screen: Units, sample: 'rebel-veteran', section: 'factions', parent: 'factions' },
  { route: 'publish', name: 'Share your map', idea: 'Four steps and a preview', Screen: Publish, section: 'workshop', parent: 'workshop', keyed: true },
  { route: 'profile', name: 'Profile', idea: 'Your record and recent games', Screen: Profile, parent: 'home' },
  { route: 'loading', name: 'Loading', idea: 'Who plays whom, and a tip', Screen: Loading, sample: 'lobby-join-l1', parent: 'play', full: true, keyed: true },
  { route: 'game', name: 'In the game', idea: 'Press Esc for the menu', Screen: Game, sample: 'mission-sp_radio_tower', parent: 'play', full: true, keyed: true },
  { route: 'results', name: 'Results', idea: 'How it went, unit by unit and minute by minute', Screen: Results, sample: 'm8', parent: 'profile', keyed: true },
]

export const pathOf = (l: Look) => (l.sample ? `${l.route}/${l.sample}` : l.route)

export function find(path: string) {
  const [route, ...rest] = path.split('/')
  const look = looks.find(l => l.route === route)
  const arg = rest.join('/')
  return look && { look, arg, id: look.keyed ? path : route }
}
