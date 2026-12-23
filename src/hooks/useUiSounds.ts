import { useEffect } from 'react'
import { playSound, unlockSounds } from '../lib/sounds'

const TARGET = 'button:not(:disabled), a[href]'

export function useUiSounds() {
  useEffect(() => {
    const focus = (e: FocusEvent) => (e.target as Element).matches(`:focus-visible:is(${TARGET})`) && playSound('hover')
    const click = (e: MouseEvent) => (e.target as Element).closest(TARGET) && playSound('click')

    addEventListener('pointerdown', unlockSounds)
    addEventListener('keydown', unlockSounds)
    addEventListener('focusin', focus)
    addEventListener('click', click)
    return () => {
      removeEventListener('pointerdown', unlockSounds)
      removeEventListener('keydown', unlockSounds)
      removeEventListener('focusin', focus)
      removeEventListener('click', click)
    }
  }, [])
}
