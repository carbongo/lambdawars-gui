import { useEffect } from 'react'

const BASE = { width: 1920, height: 1080 }

export function useUiScale() {
  useEffect(() => {
    const root = document.documentElement.style
    const fit = () => root.setProperty('zoom', String(Math.max(1, Math.min(innerWidth / BASE.width, innerHeight / BASE.height))))
    fit()
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [])
}
