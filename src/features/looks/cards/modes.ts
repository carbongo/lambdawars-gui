import type { ComponentType, SVGProps } from 'react'
import { GraduationCap, History, RadioTower } from 'lucide-react'

const files = import.meta.glob<string>('../../../assets/modes/*.webp', { eager: true, import: 'default' })
const unit = (name: string) => files[`../../../assets/modes/unit-${name}.webp`]
const army = (name: string) => files[`../../../assets/modes/army-${name}.webp`]
const symbol = (name: string) => files[`../../../assets/modes/symbol-${name}.webp`]

export type Art = { colour: string; unit: string; symbol: string | ComponentType<SVGProps<SVGSVGElement>>; army: string }

const rust = '#a2431d'
const amber = '#a96c0e'
const blue = '#2d5c80'
const olive = '#5f6a2b'
const teal = '#2b665f'
const violet = '#594176'
const blood = '#7f2a23'

const art = (colour: string, unitName: string, sign: Art['symbol'], armyName: string): Art => ({
  colour,
  unit: unit(unitName),
  symbol: typeof sign === 'string' ? symbol(sign) : sign,
  army: army(armyName),
})

export const artOf: Record<string, Art> = {
  annihilation: art(rust, 'annihilation', 'fire', 'elites'),
  'quick-join': art(blue, 'quick', 'quick', 'hunters'),
  browse: art(teal, 'browse', 'scan', 'scanners'),
  host: art(amber, 'hq', 'host', 'buildings'),
  'sandbox-mp': art(violet, 'dog', 'construct', 'rebels'),
  overrun: art(olive, 'overrun', 'overrun', 'antlions'),
  'team-vs-ai': art(blue, 'heavy', 'team', 'soldiers'),
  'join-friends': art(amber, 'friends', 'friends', 'rebels'),
  skirmish: art(blue, 'team', 'steady', 'soldiers'),
  'overrun-solo': art(blood, 'zombie', 'overrun', 'zombies'),
  sandbox: art(violet, 'vort', 'construct', 'vorts'),
  keeper: art(olive, 'guard', 'larva', 'antlions'),
  'radio-tower': art(rust, 'rebel', RadioTower, 'rebels'),
  abandoned: art(blood, 'crab', 'launch', 'zombies'),
  valley: art(teal, 'alyx', 'leave', 'rebels'),
  waste: art(amber, 'stalker', 'revol', 'stalkers'),
  saves: art(blue, 'roller', History, 'rollers'),
  tutorial: art(amber, 'worker', GraduationCap, 'rebels'),
  units: art(blue, 'mortar', 'units', 'mortars'),
  practice: art(rust, 'police', 'mark', 'police'),
}
