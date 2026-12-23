import { colours, mapById, modeById, type Access, type ColourId, type Difficulty, type FactionId, type ModeId } from '../../data/game'

export interface Occupant {
  id: string
  name: string
  avatar?: string
  ai?: Difficulty
  faction: FactionId
  colour: ColourId
  ready: boolean
}

export interface Slot {
  id: string
  team: number
  spot: number
  occupant?: Occupant
}

export interface Lobby {
  id: string
  name: string
  host: string
  access: Access
  offline: boolean
  mode: ModeId
  map: string
  setup: string
  rules: Record<string, string>
  slots: Slot[]
  watching: { id: string; name: string; avatar?: string }[]
  starting: boolean
  /** runs a newer version of the game than this player has */
  newer?: boolean
  /** the host removes whoever joins, to show how that reads */
  removesYou?: boolean
}

export const teamCount = (setup: string) => (setup === 'FFA' ? 1 : setup.split('v').length)

export function buildSlots(mapId: string, setup: string, people: Occupant[] = []): Slot[] {
  const { spots } = mapById(mapId)
  const indexed = spots.map((s, i) => ({ ...s, i }))
  const layout =
    setup === 'FFA'
      ? indexed.map(s => ({ team: 0, spot: s.i }))
      : setup.split('v').flatMap((n, t) =>
          indexed
            .filter(s => s.group === t + 1)
            .slice(0, Number(n))
            .map(s => ({ team: t + 1, spot: s.i })),
        )
  return layout.map((l, i) => ({ id: `s${l.spot}`, ...l, occupant: people[i] }))
}

export const occupants = (lobby: Lobby) => lobby.slots.flatMap(s => (s.occupant ? [s.occupant] : []))

export const freeColour = (lobby: Lobby) => colours.find(c => !occupants(lobby).some(o => o.colour === c.id))!.id

export const initialRules = (mode: ModeId) => Object.fromEntries(modeById(mode).rules.map(r => [r.id, r.initial]))

export function largestSetup(mapId: string, mode: ModeId) {
  const { setups } = mapById(mapId)
  return modeById(mode).teams ? setups.filter(s => s !== 'FFA').at(-1) ?? 'FFA' : 'FFA'
}

export type Action =
  | { type: 'mode'; mode: ModeId; map: string }
  | { type: 'map'; map: string }
  | { type: 'setup'; setup: string }
  | { type: 'rule'; id: string; value: string }
  | { type: 'access'; access: Access }
  | { type: 'rename'; name: string }
  | { type: 'take'; slot: string; me: Occupant }
  | { type: 'addAi'; slot: string }
  | { type: 'remove'; slot: string }
  | { type: 'update'; slot: string; patch: Partial<Occupant> }
  | { type: 'host'; id: string }
  | { type: 'leave'; id: string }
  | { type: 'watch'; me: { id: string; name: string; avatar?: string } }
  | { type: 'start'; starting: boolean }

const unready = (slots: Slot[]) => slots.map(s => (s.occupant && !s.occupant.ai ? { ...s, occupant: { ...s.occupant, ready: false } } : s))

function relayout(lobby: Lobby, map: string, setup: string): Lobby {
  return { ...lobby, map, setup, slots: unready(buildSlots(map, setup, occupants(lobby))) }
}

export function reduce(lobby: Lobby, action: Action): Lobby {
  const at = (id: string, fn: (s: Slot) => Slot) => ({ ...lobby, slots: lobby.slots.map(s => (s.id === id ? fn(s) : s)) })
  const without = (id: string) => lobby.slots.map(s => (s.occupant?.id === id ? { ...s, occupant: undefined } : s))

  switch (action.type) {
    case 'mode':
      return { ...relayout(lobby, action.map, largestSetup(action.map, action.mode)), mode: action.mode, rules: initialRules(action.mode) }
    case 'map':
      return relayout(lobby, action.map, largestSetup(action.map, lobby.mode))
    case 'setup':
      return relayout(lobby, lobby.map, action.setup)
    case 'rule':
      return { ...lobby, rules: { ...lobby.rules, [action.id]: action.value }, slots: unready(lobby.slots) }
    case 'access':
      return { ...lobby, access: action.access }
    case 'rename':
      return { ...lobby, name: action.name }
    case 'take': {
      const current = occupants(lobby).find(o => o.id === action.me.id)
      const moved = { ...lobby, slots: without(action.me.id), watching: lobby.watching.filter(w => w.id !== action.me.id) }
      return reduce(moved, { type: 'update', slot: action.slot, patch: current ?? { ...action.me, colour: freeColour(lobby) } })
    }
    case 'addAi':
      return at(action.slot, s => ({
        ...s,
        occupant: { id: crypto.randomUUID(), name: 'AI', ai: 'normal', faction: 'combine', colour: freeColour(lobby), ready: true },
      }))
    case 'remove':
      return at(action.slot, s => ({ ...s, occupant: undefined }))
    case 'update':
      return at(action.slot, s => ({ ...s, occupant: { ...(s.occupant as Occupant), ...action.patch } }))
    case 'host': {
      const was = lobby.slots.find(s => s.occupant?.id === lobby.host)
      const handed = { ...lobby, host: action.id, starting: false }
      return was ? { ...handed, slots: at(was.id, s => ({ ...s, occupant: { ...s.occupant!, ready: false } })).slots } : handed
    }
    case 'leave':
      return { ...lobby, slots: without(action.id), watching: lobby.watching.filter(w => w.id !== action.id) }
    case 'watch':
      return { ...lobby, slots: without(action.me.id), watching: [...lobby.watching, action.me] }
    case 'start':
      return { ...lobby, starting: action.starting }
  }
}
