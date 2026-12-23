import type { ComponentType, SVGProps } from 'react'
import { GraduationCap, History, RadioTower } from 'lucide-react'
import { mapById } from '../../../data/game'

const files = import.meta.glob<string>('../../../assets/modes/*.webp', { eager: true, import: 'default' })
const unit = (name: string) => files[`../../../assets/modes/unit-${name}.webp`]
const symbol = (name: string) => files[`../../../assets/modes/symbol-${name}.webp`]

export type Plan = 'attack' | 'defend' | 'route' | 'build' | 'search'
export type Art = { colour: string; unit: string; symbol: string | ComponentType<SVGProps<SVGSVGElement>>; plan: Plan; map: string }

const rust = '#a2431d'
const amber = '#a96c0e'
const blue = '#2d5c80'
const olive = '#5f6a2b'
const teal = '#2b665f'
const violet = '#594176'
const blood = '#7f2a23'

const art = (colour: string, unitName: string, sign: Art['symbol'], plan: Plan, map: string): Art => ({
  colour,
  unit: unit(unitName),
  symbol: typeof sign === 'string' ? symbol(sign) : sign,
  plan,
  map: mapById(map).image,
})

export const artOf: Record<string, Art> = {
  annihilation: art(rust, 'annihilation', 'fire', 'attack', 'hlw_abandoned'),
  'quick-join': art(blue, 'quick', 'quick', 'route', 'hlw_woodland'),
  browse: art(teal, 'browse', 'scan', 'search', 'hlw_washedaway'),
  host: art(amber, 'hq', 'host', 'build', 'hlw_village'),
  'sandbox-mp': art(violet, 'dog', 'construct', 'build', 'hlw_waste'),
  overrun: art(olive, 'overrun', 'overrun', 'defend', 'or_hill'),
  'team-vs-ai': art(blue, 'heavy', 'team', 'attack', 'hlw_woodland'),
  'join-friends': art(amber, 'friends', 'friends', 'search', 'hlw_village'),
  skirmish: art(blue, 'team', 'steady', 'attack', 'hlw_waste'),
  'overrun-solo': art(blood, 'zombie', 'overrun', 'defend', 'or_hot_sand'),
  sandbox: art(violet, 'vort', 'construct', 'build', 'hlw_village'),
  keeper: art(olive, 'guard', 'larva', 'defend', 'hlw_washedaway'),
  'radio-tower': art(rust, 'rebel', RadioTower, 'route', 'hlw_abandoned'),
  abandoned: art(blood, 'crab', 'launch', 'attack', 'hlw_woodland'),
  valley: art(teal, 'alyx', 'leave', 'route', 'or_hill'),
  waste: art(amber, 'stalker', 'revol', 'attack', 'hlw_waste'),
  saves: art(blue, 'roller', History, 'search', 'hlw_washedaway'),
  tutorial: art(amber, 'worker', GraduationCap, 'build', 'hlw_village'),
  units: art(blue, 'mortar', 'units', 'search', 'hlw_washedaway'),
  practice: art(rust, 'police', 'mark', 'attack', 'hlw_abandoned'),
}
