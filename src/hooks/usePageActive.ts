import { useSyncExternalStore } from 'react'

const subscribe = (notify: () => void) => {
  const events = ['focus', 'blur'] as const
  events.forEach(e => addEventListener(e, notify))
  document.addEventListener('visibilitychange', notify)
  return () => {
    events.forEach(e => removeEventListener(e, notify))
    document.removeEventListener('visibilitychange', notify)
  }
}

const active = () => !document.hidden && document.hasFocus()

export const usePageActive = () => useSyncExternalStore(subscribe, active)
