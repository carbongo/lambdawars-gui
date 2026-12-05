import avatar from '../assets/steam-avatar.jpg'
import abandoned from '../assets/missions/sp_abandoned.png'
import radioTower from '../assets/missions/sp_radio_tower.png'
import valley from '../assets/missions/sp_valley.png'
import waste from '../assets/missions/sp_waste.png'
import type { ChatMessage, DiscordServer, LastGame, LiveStats, NewsItem, Person } from './types'

export const player = { name: 'Gordon', avatar }

export const modes = ['Campaign', 'Versus AI', 'Multiplayer', 'Co-op', 'Tutorial']

export const liveStats: LiveStats = { playersOnline: 1284, openGames: 23, needPlayers: 6 }

export const lastGame: LastGame = {
  kind: 'Campaign',
  title: 'Radio Tower',
  detail: 'Normal · 2 of 3 objectives',
  image: radioTower,
}

export const news: NewsItem[] = [
  {
    id: 'league',
    tag: 'Tournament',
    title: 'Lambda League sign-ups are open',
    summary: '2v2 brackets, weekend finals, community casters.',
    image: valley,
  },
  {
    id: 'update',
    tag: 'Update',
    title: 'Balance pass: Combine Hunters',
    summary: 'Flechette damage, build times and pathing fixes.',
    image: abandoned,
  },
  {
    id: 'workshop',
    tag: 'Workshop',
    title: 'Map spotlight: Wasteland',
    summary: 'A four-player desert map with contested fuel depots.',
    image: waste,
  },
]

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
  { id: 'c1', author: 'Odessa', text: 'anyone up for a 3v3 annihilation?', time: '21:02', faction: 'rebels' },
  { id: 'c2', author: 'OverwatchVoice', text: 'hosting now, Hilltop, no modifiers', time: '21:03', faction: 'combine' },
  { id: 'c3', author: 'Laszlo', text: 'gl hf', time: '21:03', faction: 'rebels' },
  { id: 'c4', author: 'Breen', text: 'new players welcome, I can explain the basics', time: '21:05', faction: 'combine' },
]

export const discord: DiscordServer = {
  name: 'Lambda Wars Community',
  online: 312,
  invite: 'https://discord.gg/',
  voice: [
    { id: 'v1', name: 'Team Rebels', members: [friends[0], { id: 'd1', name: 'Odessa', presence: 'online' }] },
    { id: 'v2', name: 'Casting Booth', members: [{ id: 'd2', name: 'Laszlo', presence: 'online' }] },
  ],
  members: [
    { id: 'd3', name: 'Breen', presence: 'playing', activity: 'Lambda Wars' },
    { id: 'd4', name: 'Magnusson', presence: 'online' },
    { id: 'd5', name: 'Uriah', presence: 'away' },
    { id: 'd6', name: 'Griggs', presence: 'online' },
  ],
}
