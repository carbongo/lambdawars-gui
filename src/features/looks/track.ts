import { createContext } from 'react'

export const Track = createContext<string | undefined>(undefined)
export const Leave = createContext<() => void>(() => {})
