export type Presence = 'playing' | 'online' | 'away' | 'offline'

export interface Person {
  id: string
  name: string
  avatar?: string
  presence: Presence
  activity?: string
}

export interface LiveStats {
  openGames: number
  needPlayers: number
}

export interface Mode {
  id: string
  title: string
  eyebrow: string
  summary: string
  to: string
}

export interface ChatMessage {
  id: string
  author: string
  text: string
  channel?: 'everyone' | 'friends'
}

/** Something said; without `who`, a note about what happened. */
export interface Line {
  who?: string
  text: string
}
