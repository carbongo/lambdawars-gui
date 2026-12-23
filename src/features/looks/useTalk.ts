import { useState } from 'react'
import { player } from '../../data/mock'

type Line = { who: string; text: string }

export function useTalk(first: Line[]) {
  const [lines, setLines] = useState(first)
  return { lines, onSay: (text: string) => setLines(l => [...l, { who: player.name, text }]) }
}
