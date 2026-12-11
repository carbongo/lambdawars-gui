import { buildSlots, initialRules, largestSetup, type Lobby, type Occupant } from '../features/lobby/model'
import { colours, type FactionId, type ModeId } from './game'
import { friends, player } from './mock'
import './workshop'

export const me = { id: 'me', name: player.name, avatar: player.avatar }

const DEFAULT_MAP: Record<ModeId, string> = { annihilation: 'hlw_village', destroyhq: 'hlw_waste', overrun: 'or_hill', sandbox: 'hlw_abandoned' }

const person = (name: string, i: number, faction: FactionId, ready = true): Occupant => ({
  id: `p-${name}`,
  name,
  faction,
  colour: colours[i % colours.length].id,
  ready,
})

const ai = (i: number, faction: FactionId = 'combine'): Occupant => ({ ...person(`AI ${i}`, i, faction), name: 'AI', ai: 'normal' })

const you = (faction: FactionId = 'rebels'): Occupant => ({ ...me, faction, colour: 'orange', ready: false })

function lobby(id: string, name: string, host: string, mode: ModeId, people: (Occupant | undefined)[], map = DEFAULT_MAP[mode], setup = largestSetup(map, mode)): Lobby {
  const slots = buildSlots(map, setup).map((s, i) => ({ ...s, occupant: people[i] }))
  return { id, name, host, access: 'anyone', offline: false, mode, map, setup, rules: initialRules(mode), slots, watching: [], starting: false }
}

export function hostLobby(kind: string): Lobby {
  const [setup, mapId] = kind.split('@')
  const [type, mode] = setup.split('-') as ['host' | 'offline' | 'ai', ModeId]
  const base = lobby('mine', `${me.name}'s game`, me.id, mode, [you()], mapId)
  if (type === 'host') return { ...base, access: 'friends' }
  const half = base.slots.length / 2
  const people = base.slots.map((_, i) => (i === 0 ? you() : mode === 'annihilation' && i >= half ? ai(i) : undefined))
  return { ...base, offline: type === 'offline', slots: base.slots.map((s, i) => ({ ...s, occupant: people[i] })) }
}

export const openLobbies: Lobby[] = [
  lobby('l1', 'Chill 2v2, all welcome', 'p-Odessa', 'annihilation', [person('Odessa', 2, 'rebels'), undefined, person('Breen', 1, 'combine', false), undefined], 'hlw_city16', '2v2'),
  { ...lobby('l2', 'Comp 1v1 practice', 'p-Laszlo', 'annihilation', [person('Laszlo', 4, 'combine'), undefined], 'hlw_slums', 'FFA'), removesYou: true },
  lobby('l3', 'Overrun endless, hard', 'p-Barney', 'overrun', [person('Barney', 5, 'rebels'), person('Alyx', 2, 'rebels'), undefined, undefined]),
  lobby('l4', '4v4 big battle', 'p-Magnusson', 'annihilation', [
    person('Magnusson', 3, 'combine'),
    person('Uriah', 6, 'combine'),
    person('Griggs', 7, 'combine', false),
    undefined,
    person('Sheckley', 8, 'rebels'),
    person('Vance', 9, 'rebels'),
    person('Wallace', 10, 'rebels'),
    undefined,
  ]),
  lobby('l5', 'Destroy HQ rush', 'p-Cubbage', 'destroyhq', [person('Cubbage', 11, 'combine'), person('Leon', 1, 'rebels')], 'hlw_waste', '1v1'),
  { ...lobby('l9', 'Trying the new patch', 'p-Rubenstein', 'annihilation', [person('Rubenstein', 3, 'combine'), undefined], 'hlw_synth', '1v1'), newer: true },
  lobby('l6', 'New players, I teach', 'p-Kleiner', 'annihilation', [person('Kleiner', 7, 'rebels'), undefined], 'hlw_quarry', '1v1'),
  lobby('l7', 'Sandbox fun', 'p-Grigori', 'sandbox', [person('Grigori', 5, 'rebels'), person('Rubenstein', 3, 'combine'), undefined, undefined, undefined, undefined, undefined, undefined], 'hlw_abandoned'),
  lobby('l8', 'FFA mayhem', 'p-Mossman', 'annihilation', [person('Mossman', 4, 'combine'), person('Eli', 2, 'rebels'), person('Gman', 1, 'combine'), undefined], 'hlw_metro', '1v1v1v1'),
]

export const friendLobby = openLobbies[2]
export const friendNames = new Set(friends.map(f => f.name))

export function joinLobby(id: string): Lobby {
  const target = openLobbies.find(l => l.id === id) ?? openLobbies[0]
  const open = target.slots.find(s => !s.occupant)
  if (!open) return { ...target, watching: [...target.watching, me] }
  const taken = new Set(target.slots.map(s => s.occupant?.colour))
  const colour = colours.find(c => !taken.has(c.id))!.id
  return { ...target, slots: target.slots.map(s => (s === open ? { ...s, occupant: { ...you(), colour } } : s)) }
}

export function resolveLobby(arg: string): Lobby {
  if (arg.startsWith('join-')) return joinLobby(arg.slice(5))
  if (arg === 'quick') return joinLobby(openLobbies.find(l => l.slots.some(s => !s.occupant) && l.mode === 'annihilation')!.id)
  if (arg === 'friends') return joinLobby(friendLobby.id)
  return hostLobby(arg || 'host-annihilation')
}
