import { CircleCheck } from 'lucide-react'
import type { Icon } from './icon'

export type Toast = { id: number; title: string; text?: string; icon: Icon; image?: string }

let items: Toast[] = []
let next = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())

export function toast(title: string, options: { text?: string; icon?: Icon; image?: string; duration?: number } = {}) {
  const id = next++
  items = [...items, { id, title, text: options.text, icon: options.icon ?? CircleCheck, image: options.image }]
  emit()
  setTimeout(() => {
    items = items.filter(t => t.id !== id)
    emit()
  }, options.duration ?? 5000)
}

export const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))

export const getToasts = () => items
