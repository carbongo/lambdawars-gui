import { useEffect } from 'react'
import { settings } from '../features/settings/store'

const SOUNDS = { hover: 0.03, click: 0.045 }
const TARGET = 'button:not(:disabled), a[href]'

export function useUiSounds() {
  useEffect(() => {
    let ctx: AudioContext | undefined
    const buffers = new Map<keyof typeof SOUNDS, AudioBuffer>()
    let hovered: Element | null = null

    const unlock = () => {
      if (ctx) return void ctx.resume()
      ctx = new AudioContext()
      for (const name of Object.keys(SOUNDS) as (keyof typeof SOUNDS)[])
        fetch(`${import.meta.env.BASE_URL}sfx/${name}.ogg`)
          .then(r => r.arrayBuffer())
          .then(data => ctx!.decodeAudioData(data))
          .then(buffer => buffers.set(name, buffer))
    }

    const play = (name: keyof typeof SOUNDS) => {
      const buffer = buffers.get(name)
      if (!ctx || !buffer) return
      const source = ctx.createBufferSource()
      const gain = ctx.createGain()
      gain.gain.value = SOUNDS[name] * ((settings.get().values.volume as number) / 80)
      source.buffer = buffer
      source.connect(gain).connect(ctx.destination)
      source.start()
    }

    const over = (e: PointerEvent) => {
      const target = (e.target as Element).closest(TARGET)
      if (target && target !== hovered) play('hover')
      hovered = target
    }
    const click = (e: MouseEvent) => (e.target as Element).closest(TARGET) && play('click')

    addEventListener('pointerdown', unlock)
    addEventListener('keydown', unlock)
    addEventListener('pointerover', over)
    addEventListener('click', click)
    return () => {
      removeEventListener('pointerdown', unlock)
      removeEventListener('keydown', unlock)
      removeEventListener('pointerover', over)
      removeEventListener('click', click)
      void ctx?.close()
    }
  }, [])
}
