import { useEffect, useState } from 'react'

export function useRotation(length: number, intervalMs: number, paused = false) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (paused || length < 2) return
    const id = setInterval(() => setIndex(i => (i + 1) % length), intervalMs)
    return () => clearInterval(id)
  }, [length, intervalMs, paused])

  return [index, setIndex] as const
}
