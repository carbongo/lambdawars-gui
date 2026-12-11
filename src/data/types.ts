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

export interface Spotlight {
  id: string
  tag: string
  title: string
  summary: string
  tile: string
  image: string
  thumb?: string
  actions: { label: string; primary?: boolean; to: string }[]
}

export interface Mode {
  id: string
  title: string
  eyebrow: string
  summary: string
  image: string
  to?: string
}

export interface ChatMessage {
  id: string
  author: string
  text: string
  time: string
  faction?: 'rebels' | 'combine'
  system?: boolean
  channel?: ChatChannel
}

export type ChatChannel = 'everyone' | 'friends'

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
