import { createContext, type RefObject } from 'react'

export const Leave = createContext<() => void>(() => {})
export const Stage = createContext<RefObject<HTMLElement | null>>({ current: null })
