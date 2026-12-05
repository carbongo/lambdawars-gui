import { useEffect, useEffectEvent } from 'react'

type Handlers = Record<string, (e: KeyboardEvent) => void>

export function useHotkeys(handlers: Handlers) {
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea')
    if (typing && e.key !== 'Escape') return
    handlers[e.key]?.(e)
  })

  useEffect(() => {
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
}
