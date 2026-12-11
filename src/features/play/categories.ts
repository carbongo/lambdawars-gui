import { Bot, GraduationCap, Map, Swords, Users } from 'lucide-react'
import type { Icon } from '../../components/ui/icon'
import * as art from '../../data/art'
import { friends, liveStats } from '../../data/mock'
import { saves } from '../../data/saves'
import type { Mode } from '../../data/types'

export interface PlayCategory {
  id: string
  label: string
  icon: Icon
  image: string
  modes: Mode[]
}

const friendsPlaying = friends.filter(f => f.presence === 'playing').length

export const categories: PlayCategory[] = [
  {
    id: 'multiplayer',
    label: 'Multiplayer',
    icon: Swords,
    image: art.battleSquare,
    modes: [
      { id: 'annihilation', to: 'lobby/host-annihilation', eyebrow: '1v1 – 4v4', title: 'Annihilation', summary: 'Destroy every enemy building to win.', image: art.battleSquare },
      { id: 'quick-join', to: 'lobby/quick', eyebrow: `${liveStats.needPlayers} games need players`, title: 'Quick join', summary: 'Jump straight into a game that is about to start.', image: art.combineBase },
      { id: 'browse', to: 'browse', eyebrow: `${liveStats.openGames} open games`, title: 'Browse games', summary: 'Pick a map, mode and players you like.', image: art.rebelBase },
      { id: 'host', to: 'lobby/host-annihilation', eyebrow: 'Your rules', title: 'Host a game', summary: 'Choose the map and rules, then invite anyone.', image: art.rebelVillage },
      { id: 'sandbox-mp', to: 'lobby/host-sandbox', eyebrow: '1–8 players', title: 'Sandbox', summary: 'Build and experiment together, no win condition.', image: art.ritual },
    ],
  },
  {
    id: 'coop',
    label: 'Co-op',
    icon: Users,
    image: art.battleField,
    modes: [
      { id: 'overrun', to: 'lobby/host-overrun', eyebrow: '1–4 players', title: 'Overrun', summary: 'Hold out together against endless waves.', image: art.overrun },
      { id: 'team-vs-ai', to: 'lobby/ai-annihilation', eyebrow: '2–8 players', title: 'Team vs AI', summary: 'Join forces with friends against computer opponents.', image: art.hunters },
      { id: 'join-friends', to: 'lobby/friends', eyebrow: `${friendsPlaying} friends playing`, title: 'Join friends', summary: 'Hop into a game your friends are in.', image: art.rebelBase },
    ],
  },
  {
    id: 'ai',
    label: 'Versus AI',
    icon: Bot,
    image: art.battleDesert,
    modes: [
      { id: 'skirmish', to: 'lobby/offline-annihilation', eyebrow: 'Easy – Brutal', title: 'Annihilation vs AI', summary: 'Practise against computer opponents at your own pace.', image: art.battleDesert },
      { id: 'overrun-solo', to: 'lobby/offline-overrun', eyebrow: 'Solo', title: 'Overrun', summary: 'Survive the waves on your own.', image: art.overrun },
      { id: 'sandbox', to: 'lobby/offline-sandbox', eyebrow: 'No rules', title: 'Sandbox', summary: 'Spawn any unit and try ideas freely.', image: art.combineInterior },
      { id: 'keeper', to: 'loading/keeper', eyebrow: 'Bonus game', title: 'Swarm Keeper', summary: 'Dig out a lair, build rooms and cast spells.', image: art.antlion },
    ],
  },
  {
    id: 'campaign',
    label: 'Campaign',
    icon: Map,
    image: art.missionRadioTower,
    modes: [
      { id: 'radio-tower', to: 'mission/sp_radio_tower', eyebrow: 'In progress · 2 of 3', title: 'Radio Tower', summary: 'Rebuild the tower and warn White Forest.', image: art.missionRadioTower },
      { id: 'abandoned', to: 'mission/sp_abandoned', eyebrow: 'Mission', title: 'Abandoned', summary: 'Destroy the headcrab launchers in a ruined forest.', image: art.missionAbandoned },
      { id: 'valley', to: 'mission/sp_valley', eyebrow: 'Mission', title: 'Valley', summary: 'Get the refugees to safety.', image: art.missionValley },
      { id: 'waste', to: 'mission/sp_waste', eyebrow: 'Mission', title: 'Waste', summary: 'Free the labour camp and rescue Dr. Hilbert.', image: art.missionWaste },
      { id: 'saves', to: 'saves', eyebrow: `${saves.length} saved`, title: 'Saved games', summary: 'Pick up where you left off.', image: art.rebelVillage },
    ],
  },
  {
    id: 'training',
    label: 'Training',
    icon: GraduationCap,
    image: art.rebelOutpost,
    modes: [
      { id: 'tutorial', to: 'loading/tutorial', eyebrow: 'Start here · 15 min', title: 'Tutorial', summary: 'Learn to build, gather and command step by step.', image: art.rebelOutpost },
      { id: 'units', to: 'units', eyebrow: 'Rebels & Combine', title: 'Unit guide', summary: 'Every unit, what it beats and what beats it.', image: art.combineBase },
      { id: 'practice', to: 'lobby/offline-annihilation', eyebrow: 'Solo', title: 'Free practice', summary: 'An easy AI on a small map to try things out.', image: art.rebelVillage },
    ],
  },
]
