import { events } from '../events/events'

export const menu = [
  { label: 'Play', to: 'play' },
  { label: 'Factions', to: 'factions' },
  { label: 'News', to: 'events' },
  { label: 'Workshop', to: 'workshop' },
  { label: 'Settings', to: 'settings' },
]
export const [play, ...rest] = menu
export const modes = ['Multiplayer', 'Co-op', 'Versus AI', 'Campaign', 'Training']
export const headline = events[0].title
