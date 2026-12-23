import { units, type Unit } from './units'

export type GuideMode = 'standard' | 'overrun'
export type Stat = 'health' | 'speed' | 'damage' | 'rate' | 'range' | 'vision'

const read: Record<Stat, (u: Unit) => number | undefined> = {
  health: u => u.health,
  speed: u => u.speed,
  damage: u => u.attack?.damage,
  rate: u => u.attack?.rate,
  range: u => u.attack?.range,
  vision: u => u.vision,
}

/** A few giants would flatten everyone else's bar. */
const curve = (stat: Stat) => (stat === 'health' || stat === 'damage' || stat === 'rate' ? Math.sqrt : Number)

/** The Rollermine rolls three times faster than anyone, so it does not set the length of the others' bars. */
const most = Object.fromEntries(
  Object.entries(read).map(([stat, of]) => [stat, Math.max(...units.filter(u => u.id !== 'rollermine').map(u => of(u) ?? 0))]),
) as Record<Stat, number>

export function statOf(unit: Unit, stat: Stat) {
  const value = read[stat](unit)
  return { value, share: Math.min(1, curve(stat)(value ?? 0) / curve(stat)(most[stat])) }
}

/** The unit as it is in a mode; undefined when it cannot be had there. */
export const inMode = (unit: Unit, mode: GuideMode): Unit | undefined =>
  mode === 'standard' ? unit : unit.overrun && { ...unit, ...unit.overrun }
