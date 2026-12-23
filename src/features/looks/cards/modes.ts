import type { ComponentType, SVGProps } from 'react'
import { GraduationCap, History, RadioTower } from 'lucide-react'

const files = import.meta.glob<string>('../../../assets/modes/*.webp', { eager: true, import: 'default' })
const unit = (name: string) => files[`../../../assets/modes/unit-${name}.webp`]
const symbol = (name: string) => files[`../../../assets/modes/symbol-${name}.webp`]

export type Art = { colour: string; unit: string; symbol: string | ComponentType<SVGProps<SVGSVGElement>> }

const rust = '#a2431d'
const amber = '#a96c0e'
const blue = '#2d5c80'
const olive = '#5f6a2b'
const teal = '#2b665f'
const violet = '#594176'
const blood = '#7f2a23'

const art = (colour: string, unitName: string, sign: Art['symbol']): Art => ({
  colour,
  unit: unit(unitName),
  symbol: typeof sign === 'string' ? symbol(sign) : sign,
})

export const artOf: Record<string, Art> = {
  annihilation: art(rust, 'annihilation', 'fire'),
  'quick-join': art(blue, 'quick', 'quick'),
  browse: art(teal, 'browse', 'scan'),
  host: art(amber, 'hq', 'host'),
  'sandbox-mp': art(violet, 'dog', 'construct'),
  overrun: art(olive, 'overrun', 'overrun'),
  'team-vs-ai': art(blue, 'heavy', 'team'),
  'join-friends': art(amber, 'friends', 'friends'),
  skirmish: art(blue, 'team', 'steady'),
  'overrun-solo': art(blood, 'zombie', 'overrun'),
  sandbox: art(violet, 'vort', 'construct'),
  keeper: art(olive, 'guard', 'larva'),
  'radio-tower': art(rust, 'rebel', RadioTower),
  abandoned: art(blood, 'crab', 'launch'),
  valley: art(teal, 'alyx', 'leave'),
  waste: art(amber, 'stalker', 'revol'),
  saves: art(blue, 'roller', History),
  tutorial: art(amber, 'worker', GraduationCap),
  units: art(blue, 'mortar', 'units'),
  practice: art(rust, 'police', 'mark'),
}
