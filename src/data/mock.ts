import avatar from '../assets/steam-avatar.jpg'
import type { ChatMessage, LiveStats, Person } from './types'

export const player = { name: 'Gordon', avatar }

export const liveStats: LiveStats = { openGames: 23, needPlayers: 6 }

export const friends: Person[] = [
  { id: 'f1', name: 'Alyx', presence: 'playing', activity: 'Multiplayer · 2v2 on Hilltop' },
  { id: 'f2', name: 'Barney', presence: 'playing', activity: 'Co-op · Wave 14' },
  { id: 'f3', name: 'Vortigaunt', presence: 'online' },
  { id: 'f4', name: 'Grigori', presence: 'online' },
  { id: 'f5', name: 'Kleiner', presence: 'away' },
  { id: 'f6', name: 'Eli', presence: 'offline', activity: 'Last seen 2 days ago' },
  { id: 'f7', name: 'Mossman', presence: 'offline', activity: 'Last seen last week' },
]

export const chat: ChatMessage[] = [
  { id: 'c1', author: 'Odessa', text: 'anyone up for a 3v3 annihilation?' },
  { id: 'c2', author: 'OverwatchVoice', text: 'hosting now, Hilltop, no modifiers' },
  { id: 'c3', author: 'Laszlo', text: 'gl hf' },
  { id: 'c4', author: 'Alyx', text: 'one more after this one?', channel: 'friends' },
  { id: 'c5', author: 'Breen', text: 'new players welcome, I can explain the basics' },
  { id: 'c6', author: 'Barney', text: 'wave 14, send help', channel: 'friends' },
]
