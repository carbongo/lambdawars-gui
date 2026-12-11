import { useEffect } from 'react'

const AFTER = 60_000
const INPUT = ['pointermove', 'pointerdown', 'keydown', 'wheel'] as const

export function useIdle(active: boolean) {
  useEffect(() => {
    const root = document.documentElement
    let timer = 0
    const wake = () => {
      root.toggleAttribute('data-idle', !active)
      clearTimeout(timer)
      if (active) timer = setTimeout(() => root.setAttribute('data-idle', ''), AFTER)
    }
    wake()
    INPUT.forEach(e => addEventListener(e, wake, { passive: true }))
    return () => {
      clearTimeout(timer)
      INPUT.forEach(e => removeEventListener(e, wake))
    }
  }, [active])
}
