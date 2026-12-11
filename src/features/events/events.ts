import data from '../../data/events.json'

export type Block = { t: 'p' | 'h' | 'li'; text: string } | { t: 'img'; src: string }
export interface SteamEvent {
  id: string
  kind: 'news' | 'update' | 'release' | 'event'
  title: string
  subtitle: string
  summary: string
  date: string
  image: string | null
  url: string
  body: Block[]
}

export const events = data as SteamEvent[]

export const kindLabel: Record<SteamEvent['kind'], string> = { news: 'News', update: 'Update', release: 'Launch', event: 'Event' }

export const eventDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export const cleanTitle = (title: string) => title.replace(/\s*\(?rev\.\s*\d+\)?/i, '')
