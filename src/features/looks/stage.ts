import { createContext, type RefObject } from 'react'

export const Leave = createContext<() => void>(() => {})
export const Stage = createContext<RefObject<HTMLElement | null>>({ current: null })
/** False for the small pictures in the gallery, which must not act on their own. */
export const Live = createContext(true)
