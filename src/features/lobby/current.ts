import { useSyncExternalStore } from 'react'
import { me, resolveLobby } from '../../data/lobbies'
import type { Line } from '../../data/types'
import { occupants, reduce, type Action, type Lobby, type Occupant } from './model'

const COUNTDOWN = 5

/** The game being set up; it stays while the player looks around. */
export type Current = { arg: string; lobby: Lobby; lines: Line[]; invited: string[]; left: number; removed?: boolean }

const guests: Record<string, (Occupant | undefined)[]> = {
  annihilation: [
    { id: 'alyx', name: 'Alyx', faction: 'rebels', colour: 'gold', ready: true },
    { id: 'eli', name: 'Eli', faction: 'rebels', colour: 'green', ready: true },
    undefined,
    { id: 'breen', name: 'Breen', faction: 'combine', colour: 'blue', ready: true },
    { id: 'ai1', name: 'AI', ai: 'normal', faction: 'combine', colour: 'purple', ready: true },
    { id: 'ai2', name: 'AI', ai: 'hard', faction: 'combine', colour: 'sky', ready: true },
  ],
  overrun: [
    { id: 'alyx', name: 'Alyx', faction: 'rebels', colour: 'gold', ready: true },
    { id: 'eli', name: 'Eli', faction: 'rebels', colour: 'green', ready: true },
  ],
  sandbox: [{ id: 'alyx', name: 'Alyx', faction: 'rebels', colour: 'gold', ready: true }],
}

function openLobby(arg: string): Lobby {
  const lobby = resolveLobby(arg === 'host-annihilation' ? `${arg}@hlw_abandoned` : arg)
  if (!arg.startsWith('host-')) return lobby
  return { ...lobby, slots: lobby.slots.map((slot, i) => ({ ...slot, occupant: i ? guests[lobby.mode]?.[i - 1] : slot.occupant })) }
}

const mine: Line[] = [
  { who: 'Eli', text: 'good game everyone' },
  { who: 'Breen', text: 'rematch?' },
  { who: 'Alyx', text: "one more, I'm in" },
  { who: 'Eli', text: 'can we do Abandoned this time' },
  { who: 'Breen', text: 'fine, but I keep the AIs' },
  { who: 'Alyx', text: "they won't help you" },
  { who: 'Eli', text: 'ready when you are, Gordon' },
]

export const isHost = (lobby: Lobby) => lobby.host === me.id
export const seated = (lobby: Lobby) => lobby.slots.find(x => x.occupant?.id === me.id)
export const others = (lobby: Lobby) => [...occupants(lobby).filter(o => !o.ai), ...lobby.watching].filter(x => x.id !== me.id)
/** Whether leaving means someone else has to host. */
export const leavesOthers = (lobby: Lobby) => isHost(lobby) && !lobby.offline && others(lobby).length > 0

/** What has been said before you came in, by whoever is there. */
function banter(lobby: Lobby): Line[] {
  const names = occupants(lobby).filter(o => !o.ai && o.id !== me.id).map(o => o.name)
  if (isHost(lobby) && lobby.mode === 'annihilation') return mine.filter(l => names.includes(l.who!))
  return names.slice(0, 2).map((who, i) => ({ who, text: i ? 'good luck, have fun' : 'hey, welcome' }))
}

let current: Current | undefined
const listeners = new Set<() => void>()
const set = (next?: Current) => {
  current = next
  listeners.forEach(l => l())
}
const change = (patch: (c: Current) => Partial<Current>) => current && set({ ...current, ...patch(current) })

export const game = {
  get: () => current,
  enter(arg: string) {
    if (current?.arg === arg) return
    const lobby = openLobby(arg)
    set({ arg, lobby, lines: banter(lobby), invited: [], left: COUNTDOWN })
  },
  leave: () => set(),
  dispatch: (action: Action) => change(c => ({ lobby: reduce(c.lobby, action), ...(action.type === 'start' && { left: COUNTDOWN }) })),
  tick: () => change(c => ({ left: c.left - 1 })),
  say: (line: Line) => change(c => ({ lines: [...c.lines, line] })),
  invite: (id: string) => change(c => ({ invited: [...c.invited, id] })),
  remove: () => change(() => ({ removed: true })),
}

const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))
export const useGame = () => useSyncExternalStore(subscribe, game.get)
