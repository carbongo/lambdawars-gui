import type { Lobby } from '../features/lobby/model'
import { colours, modeById, type ColourId, type ModeId } from './game'
import { player } from './mock'
import { units, type UnitFaction } from './units'

export interface MatchPlayer {
  name: string
  avatar?: string
  me?: boolean
  ai?: boolean
  faction: UnitFaction
  colour: ColourId
  team: number
  won: boolean
  kills: number
  lost: number
  /** zones captured, none in modes without them */
  zones: number
  /** the longest any of them was held, in minutes */
  held: number
  /** attacks stopped at own or a teammate's zones and buildings */
  defended: number
  healed: number
  buildings: number
  collected: number
  spent: { units: number; buildings: number; upgrades: number }
  /** requisition held, one sample per minute */
  bank: number[]
  /** army size, one sample per minute */
  army: number[]
  built: { unit: string; count: number; lost: number }[]
}

export interface Match {
  id: string
  date: string
  mode: ModeId
  map: string
  setup: string
  minutes: number
  won: boolean
  /** there to watch: played with other people and recorded by the host */
  recorded: boolean
  players: MatchPlayer[]
}

const others = colours.filter(c => c.id !== 'orange')

export function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

const drawn = (): UnitFaction => (Math.random() < 0.5 ? 'rebels' : 'combine')

export type Seat = { name: string; faction: UnitFaction; team: number; me?: boolean; ai?: boolean }

export function match(id: string, daysAgo: number, mode: ModeId, map: string, setup: string, minutes: number, winner: number, seats: Seat[]): Match {
  const rnd = random(id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7))
  const players = seats.map((s, i): MatchPlayer => {
    const won = s.team === winner
    const skill = (won ? 1.15 : 0.85) * (0.8 + rnd() * 0.4)
    const roster = units.filter(u => u.faction === s.faction)
    const built = roster
      .filter(() => rnd() > 0.45)
      .slice(0, 7)
      .map(u => {
        const count = Math.max(1, Math.round((rnd() * 18 * skill) / u.population))
        return { unit: u.id, count, lost: Math.min(count, Math.round(count * (won ? 0.3 : 0.7) * rnd() * 1.6)) }
      })
      .sort((a, b) => b.count - a.count)
    const bank = Array.from({ length: minutes + 1 }, (_, m) => Math.round(Math.max(0, 40 + m * 22 * skill + Math.sin(m / 2 + i) * 60 * rnd() - (m > minutes * 0.7 && !won ? (m - minutes * 0.7) * 40 : 0))))
    const army = Array.from({ length: minutes + 1 }, (_, m) =>
      Math.round(Math.max(0, Math.min(60, m * 2.4 * skill + Math.cos(m / 3 + i) * 5 - (m > minutes * 0.75 && !won ? (m - minutes * 0.75) * 6 : 0)))),
    )
    const caution = rnd()
    const zoned = modeById(mode).teams
    const spentUnits = Math.round(minutes * 95 * skill)
    return {
      name: s.me ? player.name : s.name,
      avatar: s.me ? player.avatar : undefined,
      me: s.me,
      ai: s.ai,
      faction: s.faction,
      colour: s.me ? 'orange' : others[(i * 5) % others.length].id,
      team: s.team,
      won,
      kills: built.reduce((a, b) => a + b.count, 0) + Math.round(rnd() * 20 * skill),
      lost: built.reduce((a, b) => a + b.lost, 0),
      zones: zoned ? Math.round(1 + minutes * (0.1 + (1 - caution) * 0.25)) : 0,
      held: zoned ? Math.round(minutes * (0.2 + caution * 0.5)) : 0,
      defended: Math.round(minutes * (0.1 + caution * 0.6)),
      healed: (built.find(b => b.unit === 'rebel-medic')?.count ?? 0) * 4,
      buildings: Math.round(4 + minutes * 0.4 * skill),
      collected: Math.round(minutes * 140 * skill),
      spent: { units: spentUnits, buildings: Math.round(spentUnits * 0.45), upgrades: Math.round(spentUnits * 0.18 * rnd()) },
      bank,
      army,
      built,
    }
  })
  const date = new Date(Date.UTC(2026, 11, 11, 20, 30) - daysAgo * 86400000 - minutes * 60000).toISOString()
  return { id, date, mode, map, setup, minutes, won: !!players.find(p => p.me)?.won, recorded: players.filter(p => !p.ai).length > 1, players }
}

const me = (faction: UnitFaction, team: number): Seat => ({ name: 'You', faction, team, me: true })

export const matches: Match[] = [
  match('m8', 0, 'annihilation', 'hlw_village', '2v2', 24, 1, [me('rebels', 1), { name: 'Alyx', faction: 'rebels', team: 1 }, { name: 'Breen', faction: 'combine', team: 2 }, { name: 'Laszlo', faction: 'combine', team: 2 }]),
  match('m7', 0.2, 'annihilation', 'hlw_slums', '1v1', 17, 2, [me('rebels', 1), { name: 'Laszlo', faction: 'combine', team: 2 }]),
  match('m6', 1, 'overrun', 'or_hill', 'FFA', 31, 1, [me('combine', 1), { name: 'Barney', faction: 'rebels', team: 1 }, { name: 'Alyx', faction: 'rebels', team: 1 }]),
  match('m5', 2, 'destroyhq', 'hlw_waste', '1v1', 12, 1, [me('combine', 1), { name: 'Cubbage', faction: 'rebels', team: 2 }]),
  match('m4', 3, 'annihilation', 'hlw_metro', '1v1v1v1', 29, 1, [me('rebels', 1), { name: 'Mossman', faction: 'combine', team: 2 }, { name: 'Eli', faction: 'rebels', team: 3 }, { name: 'Gman', faction: 'combine', team: 4 }]),
  match('m3', 5, 'annihilation', 'hlw_woodland', '1v1', 21, 2, [me('rebels', 1), { name: 'AI', faction: 'combine', team: 2, ai: true }]),
  match('m2', 6, 'annihilation', 'hlw_city16', '2v2', 26, 1, [me('combine', 1), { name: 'Uriah', faction: 'combine', team: 1 }, { name: 'Odessa', faction: 'rebels', team: 2 }, { name: 'Leon', faction: 'rebels', team: 2 }]),
  match('m1', 9, 'annihilation', 'hlw_abandoned', '3v3', 34, 2, [
    me('rebels', 1),
    { name: 'Vance', faction: 'rebels', team: 1 },
    { name: 'Wallace', faction: 'rebels', team: 1 },
    { name: 'Magnusson', faction: 'combine', team: 2 },
    { name: 'Griggs', faction: 'combine', team: 2 },
    { name: 'Sheckley', faction: 'combine', team: 2 },
  ]),
]

export const matchById = (id: string) => matches.find(m => m.id === id) ?? last ?? matches[0]

export const career = {
  hours: 127,
  games: 214,
  wins: 121,
  rebels: 138,
  combine: 76,
}

let last: Match | undefined

export function recordMatch(lobby: Lobby | undefined, won: boolean, recorded: boolean, minutes = 22) {
  const people = lobby?.slots.flatMap(s => (s.occupant ? [{ ...s.occupant, team: s.team || lobby.slots.indexOf(s) + 1 }] : [])) ?? []
  const seats: Seat[] = people.length
    ? people.map(o => ({ name: o.ai ? 'AI' : o.name, faction: o.faction === 'random' ? drawn() : o.faction, team: o.team, me: o.id === 'me', ai: !!o.ai }))
    : [me('rebels', 1), { name: 'AI', faction: 'combine', team: 2, ai: true }]
  const mine = seats.find(s => s.me)?.team ?? 1
  const winner = won ? mine : (seats.find(s => s.team !== mine)?.team ?? mine + 1)
  last = match(`now${Date.now()}`, 0, lobby?.mode ?? 'annihilation', lobby?.map ?? 'hlw_village', lobby?.setup ?? '1v1', minutes, winner, seats)
  last.recorded &&= recorded
  matches.unshift(last)
  return last.id
}
