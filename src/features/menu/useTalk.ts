import { useState } from 'react'
import { player } from '../../data/mock'
import type { Line } from '../../data/types'

export function useTalk(first: Line[]) {
  const [lines, setLines] = useState(first)
  const add = (line: Line) => setLines(l => [...l, line])
  return { lines, add, onSay: (text: string) => add({ who: player.name, text }) }
}
