import avatar from '../assets/steam-avatar.jpg'
import * as art from './art'
import type { ChatMessage, DiscordServer, LiveStats, Person, Spotlight } from './types'

export const player = { name: 'Gordon', avatar }

export const liveStats: LiveStats = { playersOnline: 1284, openGames: 23, needPlayers: 6 }

export const spotlights: Spotlight[] = [
  {
    id: 'sides',
    tag: 'Welcome',
    title: 'Rebels vs Combine',
    summary: 'Lead the Resistance or enforce the Combine. Build a base, raise an army and outsmart your opponent in real-time battles.',
    tile: 'Choose your side',
    image: art.rebelsVsCombine,
    actions: [{ label: 'Play', primary: true, to: 'play' }, { label: 'Meet the factions', to: 'factions' }],
  },
  {
    id: 'continue',
    tag: 'Continue',
    title: 'Radio Tower',
    summary: 'Your campaign is waiting: 2 of 3 objectives done on Normal.',
    tile: 'Continue campaign',
    image: art.missionRadioTower,
    actions: [{ label: 'Continue', primary: true }, { label: 'Restart mission' }],
  },
  {
    id: 'league',
    tag: 'Event',
    title: 'Lambda League',
    summary: 'Sign-ups for the community 2v2 tournament are open. Weekend finals with live casters.',
    tile: 'Lambda League',
    image: art.battleSquare,
    actions: [{ label: 'Sign up', primary: true }, { label: 'View brackets' }],
  },
  {
    id: 'overrun',
    tag: 'Co-op',
    title: 'Hold the line',
    summary: 'Team up with up to three friends and survive endless waves in Overrun.',
    tile: 'Overrun co-op',
    image: art.battleField,
    thumb: art.overrun,
    actions: [{ label: 'Play co-op', primary: true, to: 'play' }],
  },
  {
    id: 'workshop',
    tag: 'Workshop',
    title: 'Map spotlight: Wasteland',
    summary: 'A four-player desert map with contested fuel depots, made by the community.',
    tile: 'Map spotlight',
    image: art.battleDesert,
    actions: [{ label: 'Subscribe', primary: true }, { label: 'Browse Workshop' }],
  },
  {
    id: 'update',
    tag: 'Update',
    title: 'Hunter balance pass',
    summary: 'Flechette damage, build times and pathing fixes for the Combine Hunter.',
    tile: 'Patch notes',
    image: art.rebelOutpost,
    thumb: art.hunters,
    actions: [{ label: 'Read notes', primary: true }],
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
