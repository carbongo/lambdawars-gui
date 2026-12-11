import * as art from './art'
import type { Difficulty } from './game'

export interface Mission {
  id: string
  name: string
  image: string
  story: string[]
  goals: string[]
  minutes: number
  progress?: { done: number; total: number; difficulty: Difficulty }
}

export const missions: Mission[] = [
  {
    id: 'sp_radio_tower',
    name: 'Radio Tower',
    image: art.missionRadioTower,
    story: ['The Combine are planning a big offensive against the White Forest facility.', 'You need to warn White Forest, but your radio tower has been destroyed.'],
    goals: ['Rebuild the radio tower', 'Bring back both satellite dishes', 'Send the warning to White Forest'],
    minutes: 35,
    progress: { done: 2, total: 3, difficulty: 'normal' },
  },
  {
    id: 'sp_abandoned',
    name: 'Abandoned',
    image: art.missionAbandoned,
    story: [
      'The Combine have cut a path through the forests of Eastern Europe. Old towns lie in ruins and the land has turned toxic.',
      'The Resistance has gathered what strength it has left to push back the approaching Overwatch forces.',
    ],
    goals: ['Destroy the headcrab canister launchers', 'Find the blueprints along the way', 'Bring rescued people to safety'],
    minutes: 40,
  },
  {
    id: 'sp_valley',
    name: 'Valley',
    image: art.missionValley,
    story: ['After running from the Combine, you gather your forces to strike back.'],
    goals: ['Protect the refugees', 'Bring them to the rebel outpost', 'Destroy the Combine base'],
    minutes: 30,
  },
  {
    id: 'sp_waste',
    name: 'Waste',
    image: art.missionWaste,
    story: [
      'Hundreds of citizens from City 22 have been taken to a labour camp in the Wasteland.',
      'Dr. Hilbert, a Resistance scientist, is among them. He must be rescued from the Combine.',
    ],
    goals: ['Push back Dr. Egon’s forces', 'Free the labour camp', 'Rescue Dr. Hilbert'],
    minutes: 45,
  },
]

export const missionById = (id: string) => missions.find(m => m.id === id) ?? missions[0]
