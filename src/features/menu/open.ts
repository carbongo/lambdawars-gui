import { useSyncExternalStore } from 'react'
import { player } from '../../data/mock'
import { game } from '../lobby/current'

const read = () => location.hash.replace(/^#\/?/, '')
const listeners = new Set<() => void>()
let at: number = history.state?.at ?? 0
/** The address at each step of the browser's history; unknown for steps from before a reload. */
const trail: (string | undefined)[] = []
trail[at] = read()

const arrive = (path: string) => {
  trail[at] = path
  listeners.forEach(l => l())
}

addEventListener('popstate', () => {
  if (history.state) at = history.state.at
  else {
    trail.length = ++at
    history.replaceState({ at }, '')
  }
  arrive(read())
})

let gate: ((path: string) => boolean) | undefined
/** Asked before every visit; true holds it back. */
export const setGate = (ask: typeof gate) => void (gate = ask)

export function visit(path: string, { replace = false } = {}) {
  if (gate?.(path)) return
  if (!replace) trail.length = ++at
  history[replace ? 'replaceState' : 'pushState']({ at }, '', `#/${path}`)
  arrive(path)
}
export const open = (path: string) => () => visit(path)
export const openProfile = (name: string) => open(name === player.name ? 'profile' : `profile/${name}`)

const isGame = (path: string) => /^(lobby|loading|game)\//.test(path)

/** The last place before this one that isn't a game. */
export function before() {
  for (let i = at - 1; i >= 0 && trail[i] !== undefined; i--) if (!isGame(trail[i]!) && trail[i] !== trail[at]) return { path: trail[i]!, steps: i - at }
}

/** One step back, to your game too while it is still on, or to the parent when nothing was open before. */
export const backTo = (parent: string) => () => {
  const last = trail[at - 1] === `lobby/${game.get()?.arg}` ? { steps: -1 } : before()
  if (last) history.go(last.steps)
  else visit(parent, { replace: true })
}

export const usePath = () => useSyncExternalStore(l => (listeners.add(l), () => void listeners.delete(l)), () => trail[at]!)
