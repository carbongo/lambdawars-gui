import { createContext, type RefObject } from 'react'

export const Leave = createContext<() => void>(() => {})
/** Leaves the game being set up. */
export const LeaveGame = createContext<() => void>(() => {})
export const Stage = createContext<RefObject<HTMLElement | null>>({ current: null })
