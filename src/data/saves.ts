import * as art from './art'
import hlwWoodland from '../assets/maps/hlw_woodland.jpg'

export interface Save {
  id: string
  title: string
  detail: string
  image: string
  date: string
  quick?: boolean
  /** what loading it starts */
  start: string
}

export const saves: Save[] = [
  { id: 's1', title: 'Radio Tower', detail: 'Campaign · Normal · 2 of 3 goals', image: art.missionRadioTower, date: '2026-12-11T19:42:00Z', quick: true, start: 'mission-sp_radio_tower' },
  { id: 's2', title: 'Radio Tower', detail: 'Campaign · Normal · 1 of 3 goals', image: art.missionRadioTower, date: '2026-12-10T21:15:00Z', start: 'mission-sp_radio_tower' },
  { id: 's3', title: 'Woodland vs AI', detail: 'Annihilation · 1v1 · Hard AI · 18 min in', image: hlwWoodland, date: '2026-12-08T18:03:00Z', start: 'lobby-offline-annihilation' },
  { id: 's4', title: 'Abandoned', detail: 'Campaign · Easy · Started', image: art.missionAbandoned, date: '2026-11-29T16:20:00Z', start: 'mission-sp_abandoned' },
]

const day = 86400000
export function when(iso: string, now = Date.UTC(2026, 11, 11, 21)) {
  const d = new Date(iso)
  const days = Math.floor(now / day) - Math.floor(d.getTime() / day)
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
  if (days < 1) return `Today, ${time}`
  if (days < 2) return `Yesterday, ${time}`
  if (days < 7) return `${days} days ago`
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
}
