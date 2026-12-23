import { buildSlots, initialRules, type Lobby } from '../features/lobby/model'
import { mapById, modeById, type ModeId } from './game'
import { match, matches, random, type Match, type MatchPlayer, type Seat } from './matches'
import { player } from './mock'

const seats = (...teams: string[]): Seat[] =>
  teams.flatMap((team, t) =>
    team.split(' ').map(x => {
      const [name, faction] = x.split(':')
      return { name, faction: faction === 'c' ? 'combine' : 'rebels', team: t + 1 }
    }),
  )

/** Matches other people played; the seam for shared recordings. */
const everyone: Match[] = [
  match('r1', 0, 'annihilation', 'hlw_woodland', '2v2', 27, 2, seats('Odessa:r Leon:r', 'Breen:c Uriah:c')),
  match('r2', 0.1, 'annihilation', 'hlw_slums', '1v1', 14, 1, seats('Magnusson:c', 'Laszlo:r')),
  match('r3', 0.3, 'annihilation', 'hlw_abandoned', '4v4', 41, 1, seats('Vance:r Griggs:r Sheckley:r Winston:r', 'Breen:c Wallace:c Cubbage:c Gman:c')),
  match('r4', 0.6, 'annihilation', 'hlw_metro', '2v2', 22, 1, seats('Alyx:r Barney:r', 'Magnusson:c Griggs:c')),
  match('r5', 1, 'destroyhq', 'hlw_waste', '3v3', 33, 2, seats('Wallace:c Uriah:c Leon:r', 'Odessa:r Vance:r Laszlo:c')),
  match('r6', 1.4, 'overrun', 'or_hot_sand', 'FFA', 46, 1, [
    { name: 'Vortigaunt', faction: 'rebels', team: 1 },
    { name: 'Grigori', faction: 'rebels', team: 1 },
    { name: 'Sheckley', faction: 'combine', team: 1 },
  ]),
  match('r7', 2, 'annihilation', 'hlw_synth', '1v1v1v1', 38, 3, seats('Gman:c', 'Cubbage:r', 'Eli:r', 'Winston:c')),
  match('r8', 2.3, 'annihilation', 'hlw_city16', '1v1', 19, 2, seats('Breen:c', 'Odessa:r')),
  match('r9', 4, 'destroyhq', 'hlw_village', '2v2', 25, 1, seats('Mossman:c Kleiner:c', 'Leon:r Vance:r')),
  match('r10', 5, 'annihilation', 'hlw_aurora', '3v3', 36, 2, seats('Griggs:r Laszlo:r Winston:r', 'Uriah:c Magnusson:c Wallace:c')),
]

const likes: Record<string, number> = { r1: 48, r2: 12, r3: 213, r4: 37, r5: 64, r6: 91, r7: 156, r8: 9, r9: 22, r10: 71, m8: 14, m7: 3, m6: 26, m5: 1, m4: 58, m2: 11, m1: 19 }
export const likesOf = (m: Match) => likes[m.id] ?? 0

export const recordings = {
  everyone: () => everyone,
  yours: () => matches.filter(m => m.recorded),
}

const regulars = ['Odessa', 'Laszlo', 'Breen', 'Vance', 'Magnusson', 'Uriah', 'Griggs', 'Leon', 'Cubbage', 'Winston']
const grounds = ['hlw_village', 'hlw_slums', 'hlw_woodland', 'hlw_city16', 'hlw_waste', 'hlw_aurora']

/** Older example matches, the same ones every time for a name. */
function older(name: string): Match[] {
  const rnd = random([...name].reduce((a, c) => a * 33 + c.charCodeAt(0), 11))
  rnd()
  const pick = <T,>(from: T[]) => from[Math.floor(rnd() * from.length)]
  return Array.from({ length: 6 }, (_, i) => {
    const map = pick(grounds)
    const size = rnd() < 0.5 || !mapById(map).setups.includes('2v2') ? 1 : 2
    const others = regulars.filter(x => x !== name).sort(() => rnd() - 0.5)
    const people = [name, ...others].slice(0, size * 2)
    return match(
      `${name}.${i}`,
      6 + i * 2.7 + rnd(),
      pick<ModeId>(['annihilation', 'annihilation', 'destroyhq']),
      map,
      `${size}v${size}`,
      14 + Math.round(rnd() * 24),
      1 + Math.round(rnd()),
      people.map((x, n) => ({ name: x, faction: rnd() < 0.5 ? 'rebels' : 'combine', team: n < size ? 1 : 2 })),
    )
  })
}

export function playedBy(name: string): Match[] {
  if (name === player.name) return matches
  const seen = [...matches, ...everyone].filter(m => m.players.some(x => x.name === name && !x.ai))
  return [...seen, ...older(name)].sort((a, b) => b.date.localeCompare(a.date))
}

export const recordingById = (id: string) => [...matches, ...everyone, ...(id.includes('.') ? older(id.split('.')[0]) : [])].find(m => m.id === id) ?? everyone[0]

export const sidesOf = (m: Match): MatchPlayer[][] => [...new Set(m.players.map(x => x.team))].map(t => m.players.filter(x => x.team === t))

/** The match as it was set up, for its map with start spots. */
export function lobbyOf(m: Match): Lobby {
  const spots = buildSlots(m.map, 'FFA')
  const own = buildSlots(m.map, m.setup)
  const taken = new Set<string>()
  const slots = m.players.map(x => {
    const slot = own.find(o => o.team === x.team && !taken.has(o.id)) ?? spots.find(o => !taken.has(o.id))!
    taken.add(slot.id)
    return { ...slot, team: x.team, occupant: { id: x.name, name: x.name, avatar: x.avatar, ai: x.ai ? ('normal' as const) : undefined, faction: x.faction, colour: x.colour, ready: true } }
  })
  return { id: m.id, name: '', host: '', access: 'anyone', offline: false, mode: m.mode, map: m.map, setup: m.setup, rules: initialRules(m.mode), slots, watching: [], starting: false }
}

export function outcome(m: Match) {
  if (m.players.some(x => x.me)) return m.won ? 'Victory' : 'Defeat'
  const winners = m.players.filter(x => x.won)
  if (!modeById(m.mode).teams) return winners.length ? 'They held out' : 'Overrun'
  return winners.length === 1 ? `${winners[0].name} won` : `Team ${winners[0].team} won`
}
