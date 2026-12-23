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
import { Watch } from './screens/Watch'
import { Workshop } from './screens/Workshop'

export type Entry = {
  route: string
  Screen: ComponentType<{ arg: string }>
  /** the top bar item it belongs to */
  section?: string
  /** where Back leads when nothing was open before it */
  parent?: string
  /** covers the top bar */
  full?: boolean
  /** another argument is another visit, not a choice inside the screen */
  keyed?: boolean
}

export const screens: Entry[] = [
  { route: 'home', Screen: MainMenu },
  { route: 'play', Screen: Play, section: 'play', parent: 'home' },
  { route: 'factions', Screen: Factions, section: 'factions', parent: 'home' },
  { route: 'watch', Screen: Watch, section: 'watch', parent: 'home' },
  { route: 'events', Screen: News, parent: 'home' },
  { route: 'workshop', Screen: Workshop, section: 'workshop', parent: 'home', keyed: true },
  { route: 'settings', Screen: Settings, section: 'settings', parent: 'home' },
  { route: 'browse', Screen: Browse, section: 'play', parent: 'play' },
  { route: 'lobby', Screen: Lobby, section: 'play', parent: 'play', keyed: true },
  { route: 'mission', Screen: Mission, section: 'play', parent: 'play' },
  { route: 'saves', Screen: Saves, section: 'play', parent: 'play' },
  { route: 'units', Screen: Units, section: 'factions', parent: 'factions' },
  { route: 'publish', Screen: Publish, section: 'workshop', parent: 'workshop', keyed: true },
  { route: 'profile', Screen: Profile, parent: 'home', keyed: true },
  { route: 'loading', Screen: Loading, parent: 'play', full: true, keyed: true },
  { route: 'game', Screen: Game, parent: 'play', full: true, keyed: true },
  { route: 'results', Screen: Results, parent: 'profile', keyed: true },
]

export function find(path: string) {
  const [route, ...rest] = path.split('/')
  const entry = screens.find(e => e.route === route) ?? screens[0]
  return { entry, arg: rest.join('/'), id: entry.keyed ? path : entry.route }
}
