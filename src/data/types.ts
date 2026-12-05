export type Presence = 'playing' | 'online' | 'away' | 'offline'

export interface Person {
  id: string
  name: string
  avatar?: string
  presence: Presence
  activity?: string
}

export interface LiveStats {
  playersOnline: number
  openGames: number
  needPlayers: number
}

export interface LastGame {
  kind: string
  title: string
  detail: string
  image: string
}

export interface NewsItem {
  id: string
  tag: string
  title: string
  summary: string
  image: string
}

export interface ChatMessage {
  id: string
  author: string
  text: string
  time: string
  faction?: 'rebels' | 'combine'
}

export interface VoiceChannel {
  id: string
  name: string
  members: Person[]
}

export interface DiscordServer {
  name: string
  online: number
  invite: string
  voice: VoiceChannel[]
  members: Person[]
}
