import { useEffect, type RefObject } from 'react'

export function usePointerParallax(ref: RefObject<HTMLElement | null>, enabled: boolean, x = 24, y = 16) {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const px = (e.clientX / innerWidth) * 2 - 1
        const py = (e.clientY / innerHeight) * 2 - 1
        el.style.transform = `translate(${(-px * x).toFixed(1)}px, ${(-py * y).toFixed(1)}px)`
      })
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('pointermove', onMove)
    }
  }, [ref, enabled, x, y])
}
