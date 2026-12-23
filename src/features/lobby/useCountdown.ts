import { useEffect, useState } from 'react'

const COUNTDOWN = 5

export function useCountdown(running: boolean) {
  const [left, setLeft] = useState(COUNTDOWN)
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setLeft(n => Math.max(0, n - 1)), 1000)
    return () => {
      clearInterval(id)
      setLeft(COUNTDOWN)
    }
  }, [running])
  return left
}
