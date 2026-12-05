import { useEffect } from 'react'

export function usePointerParallax() {
  useEffect(() => {
    const root = document.documentElement.style
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        root.setProperty('--px', ((e.clientX / innerWidth) * 2 - 1).toFixed(3))
        root.setProperty('--py', ((e.clientY / innerHeight) * 2 - 1).toFixed(3))
      })
    }
    addEventListener('pointermove', onMove)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('pointermove', onMove)
    }
  }, [])
}
