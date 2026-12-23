import { createContext, type RefObject } from 'react'
import type { Chat } from './Talk'

export const Leave = createContext<() => void>(() => {})
/** Leaves the game being set up. */
export const LeaveGame = createContext<() => void>(() => {})
export const Stage = createContext<RefObject<HTMLElement | null>>({ current: null })
/** The chat window's content, the same wherever it stands. */
export const Chatting = createContext<Chat | undefined>(undefined)
