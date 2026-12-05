import { Cpu, Crosshair, HeartPulse, Shield, Users, Zap } from 'lucide-react'
import type { Icon } from '../../components/ui/icon'

export interface Faction {
  id: 'rebels' | 'combine'
  name: string
  tagline: string
  summary: string
  traits: { icon: Icon; text: string }[]
  units: string[]
}

export const factions: Faction[] = [
  {
    id: 'rebels',
    name: 'Rebels',
    tagline: 'The Resistance',
    summary: 'Scrappy guerrilla fighters who win with numbers, mobility and improvisation.',
    traits: [
      { icon: Users, text: 'Cheap, versatile infantry: swarm and flank' },
      { icon: HeartPulse, text: 'Medics and Vortigaunts keep squads alive' },
      { icon: Zap, text: 'Saboteurs, RPGs and C4 crack fortified bases' },
    ],
    units: ['Rebel', 'Medic', 'Flamer', 'Saboteur', 'Vortigaunt', 'Veteran'],
  },
  {
    id: 'combine',
    name: 'Combine',
    tagline: 'The Overwatch',
    summary: 'A disciplined occupying army: fewer, tougher units backed by heavy technology.',
    traits: [
      { icon: Shield, text: 'Armoured soldiers that hold any line' },
      { icon: Cpu, text: 'Power generators fuel turrets and energy weapons' },
      { icon: Crosshair, text: 'Hunters and Striders break armies late in the game' },
    ],
    units: ['Metrocop', 'Soldier', 'Elite', 'Sniper', 'Hunter', 'Strider'],
  },
]
