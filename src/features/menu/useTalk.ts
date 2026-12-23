import { useState } from 'react'
import { player } from '../../data/mock'

/** Without `who`, a note about what happened. */
export type Line = { who?: string; text: string }

export function useTalk(first: Line[]) {
  const [lines, setLines] = useState(first)
  const add = (line: Line) => setLines(l => [...l, line])
  return { lines, add, onSay: (text: string) => add({ who: player.name, text }) }
}
