import { useSyncExternalStore } from 'react'
import { defaults, type Value } from './options'
import { defaultBinds, type Binds, type KeySet } from './keys'

const KEY = 'lw-settings'

type State = { values: Record<string, Value>; binds: Record<KeySet, Binds> }

const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<State>
  } catch {
    return {}
  }
})()

let state: State = {
  values: { ...defaults, ...saved.values },
  binds: { rts: { ...defaultBinds.rts, ...saved.binds?.rts }, fps: { ...defaultBinds.fps, ...saved.binds?.fps } },
}
const listeners = new Set<() => void>()

function commit(next: State) {
  state = next
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach(l => l())
}

export const settings = {
  get: () => state,
  set: (patch: Record<string, Value>) => commit({ ...state, values: { ...state.values, ...patch } }),
  bind: (set: KeySet, binds: Binds) => commit({ ...state, binds: { ...state.binds, [set]: binds } }),
  replace: (next: State) => commit(next),
  subscribe: (l: () => void) => (listeners.add(l), () => void listeners.delete(l)),
}

export const useSettings = () => useSyncExternalStore(settings.subscribe, settings.get)
export const useSetting = <T extends Value>(id: string) => useSettings().values[id] as T
