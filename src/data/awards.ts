import { modeById } from './game'
import type { Match, MatchPlayer } from './matches'

/** What a player is credited with: a title when nobody did it better, always the deed itself. */
export type Credit = { title?: string; deed: string }

const n = new Intl.NumberFormat('en').format
const many = (count: number, one: string, more = `${one}s`) => `${n(count)} ${count === 1 ? one : more}`
const peak = (x: MatchPlayer) => Math.max(...x.army)

const feats: { title: string; of: (x: MatchPlayer) => number; deed: (x: MatchPlayer) => string; when?: 'zones' | 'team' }[] = [
  { title: 'Held the line', of: x => x.defended, deed: x => `Stopped ${many(x.defended, 'attack')}` },
  { title: 'Most zones', of: x => x.zones, deed: x => `Captured ${many(x.zones, 'zone')}`, when: 'zones' },
  { title: 'Longest hold', of: x => x.held, deed: x => `Held a zone for ${x.held} min`, when: 'zones' },
  { title: 'Kept the team alive', of: x => x.healed, deed: x => `Healed ${many(x.healed, 'unit')}`, when: 'team' },
  { title: 'Most defeated', of: x => x.kills, deed: x => `Defeated ${many(x.kills, 'unit')}` },
  { title: 'Richest', of: x => x.collected, deed: x => `Collected ${n(x.collected)} requisition`, when: 'zones' },
  { title: 'Biggest army', of: peak, deed: x => `Led ${many(peak(x), 'unit')} at once` },
  { title: 'Fewest losses', of: x => 1 / (1 + x.lost), deed: x => `Lost ${many(x.lost, 'unit')}` },
]

export const hasZones = (m: Match) => modeById(m.mode).teams
export const matesOf = (m: Match, x: MatchPlayer) => m.players.filter(o => o.team === x.team)

/** One credit each: titles go to whoever leads by most, everyone else gets the thing they came closest to the best in. */
export function creditsOf(match: Match) {
  const credits = new Map<MatchPlayer, Credit>()
  const usable = feats.filter(f => f.when !== 'zones' || hasZones(match))
  const given = new Set<string>()
  const claims = usable
    .flatMap(f => {
      const [first, second] = match.players.toSorted((a, b) => f.of(b) - f.of(a))
      const lead = second ? f.of(first) / Math.max(f.of(second), 0.01) : 1
      const alone = f.when === 'team' && matesOf(match, first).length === 1
      return lead > 1 && !alone ? [{ f, first, lead }] : []
    })
    .sort((a, b) => b.lead - a.lead)
  for (const { f, first } of claims)
    if (!credits.has(first)) {
      credits.set(first, { title: f.title, deed: f.deed(first) })
      given.add(f.title)
    }
  for (const x of match.players) {
    if (credits.has(x)) continue
    const closeness = (f: (typeof feats)[number]) => f.of(x) / Math.max(...match.players.map(f.of), 0.01)
    const best = usable.filter(f => f.title !== 'Fewest losses' && f.of(x) > 0 && (f.when !== 'team' || matesOf(match, x).length > 1)).toSorted((a, b) => closeness(b) - closeness(a))
    const f = best.find(f => !given.has(f.title)) ?? best[0] ?? usable[0]
    credits.set(x, { deed: f.deed(x) })
    given.add(f.title)
  }
  return credits
}

/** Defending, zones, fighting and gathering count the same. */
export function bestOf(players: MatchPlayer[]) {
  const counted = [(x: MatchPlayer) => x.defended, (x: MatchPlayer) => x.zones, (x: MatchPlayer) => x.kills, (x: MatchPlayer) => x.collected]
  const worth = (x: MatchPlayer) => counted.reduce((sum, of) => sum + of(x) / Math.max(...players.map(of), 1), 0)
  const people = players.filter(x => !x.ai)
  return (people.length ? people : players).toSorted((a, b) => worth(b) - worth(a))[0]
}
