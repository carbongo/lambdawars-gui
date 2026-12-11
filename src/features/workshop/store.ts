import { useSyncExternalStore } from 'react'
import { workshopItems, type WorkshopItem } from '../../data/workshop'

export type Upload = { title: string; image: string; progress: number }

type State = { added: Set<string>; items: WorkshopItem[]; upload?: Upload }

let state: State = { added: new Set(['3101', '3103', '3107', '3111']), items: workshopItems }
const listeners = new Set<() => void>()
const commit = (next: Partial<State>) => {
  state = { ...state, ...next }
  listeners.forEach(l => l())
}

export const workshop = {
  get: () => state,
  subscribe: (l: () => void) => (listeners.add(l), () => void listeners.delete(l)),
  toggle(id: string) {
    const added = new Set(state.added)
    if (added.has(id)) added.delete(id)
    else added.add(id)
    commit({ added })
  },
  publish(item: WorkshopItem, onDone: () => void) {
    commit({ upload: { title: item.title, image: item.preview, progress: 0 } })
    const id = setInterval(() => {
      const progress = Math.min(100, (state.upload?.progress ?? 0) + 4 + Math.random() * 9)
      if (progress < 100) return commit({ upload: { ...state.upload!, progress } })
      clearInterval(id)
      const exists = state.items.some(i => i.id === item.id)
      commit({
        upload: undefined,
        items: exists ? state.items.map(i => (i.id === item.id ? item : i)) : [item, ...state.items],
        added: new Set([...state.added, item.id]),
      })
      onDone()
    }, 220)
  },
}

export const useWorkshop = () => useSyncExternalStore(workshop.subscribe, workshop.get)
export const isAdded = (mapId: string) => state.items.some(i => i.map.id === mapId && state.added.has(i.id))
