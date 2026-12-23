import { createContext, type RefObject } from 'react'
import type { useTalk } from './useTalk'

export const Leave = createContext<() => void>(() => {})
export const Stage = createContext<RefObject<HTMLElement | null>>({ current: null })

/** The chat with everyone, shared by the main menu and the top bar. */
export const World = createContext<ReturnType<typeof useTalk>>({ lines: [], onSay: () => {} })
