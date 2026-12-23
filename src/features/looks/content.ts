import { Hammer, Newspaper, Settings, Shield } from 'lucide-react'
import { events } from '../events/events'

export const rest = [
  { label: 'Factions', to: 'factions', icon: Shield },
  { label: 'News', to: 'events', icon: Newspaper },
  { label: 'Workshop', to: 'workshop', icon: Hammer },
  { label: 'Settings', to: 'settings', icon: Settings },
]

export const status = [
  { label: 'Continue', value: 'Radio Tower', to: 'mission/sp_radio_tower' },
  { label: 'News', value: events[0].title, to: 'events' },
  { label: 'Friends', value: '5 here now', to: 'profile' },
]
