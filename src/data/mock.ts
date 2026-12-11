import avatar from '../assets/steam-avatar.jpg'
import * as art from './art'
import { events } from '../features/events/events'
import type { ChatMessage, DiscordServer, LiveStats, Person, Spotlight } from './types'

export const player = { name: 'Gordon', avatar }

export const liveStats: LiveStats = { playersOnline: 1284, openGames: 23, needPlayers: 6 }

export const spotlights: Spotlight[] = [
  {
    id: 'sides',
    tag: 'Welcome',
    title: 'Rebels vs Combine',
    summary: 'Lead the Resistance or enforce the Combine in real-time battles.',
    tile: 'Choose your side',
    image: art.rebelsVsCombine,
    actions: [{ label: 'Meet the factions', primary: true, to: 'factions' }],
  },
  {
    id: 'continue',
    tag: 'Jump back in',
    title: 'Radio Tower',
    summary: 'Campaign on Normal · 2 of 3 goals done.',
    tile: 'Jump back in',
    image: art.missionRadioTower,
    actions: [
      { label: 'Continue', primary: true, to: 'mission/sp_radio_tower' },
      { label: 'Host Village 2v2 again', to: 'lobby/host-annihilation@hlw_village' },
    ],
  },
  {
    id: 'news',
    tag: 'Latest news',
    title: events[0].title,
    summary: events[0].summary,
    tile: 'Latest news',
    image: events[0].image ?? art.battleSquare,
    actions: [{ label: 'Read more', primary: true, to: `events/${events[0].id}` }],
  },
  {
    id: 'overrun',
    tag: 'Co-op',
    title: 'Hold the line',
    summary: 'Survive endless waves with up to three friends.',
    tile: 'Overrun co-op',
    image: art.battleField,
    thumb: art.overrun,
    actions: [{ label: 'Play co-op', primary: true, to: 'play' }],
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
  { id: 'c4', author: 'Alyx', text: 'one more after this one?', time: '21:05', channel: 'friends' },
  { id: 'c5', author: 'Breen', text: 'new players welcome, I can explain the basics', time: '21:05', faction: 'combine' },
  { id: 'c6', author: 'Barney', text: 'wave 14, send help', time: '21:06', channel: 'friends' },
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
