import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../features/settings/store'

const MAX = 0.6

const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5)
const title = (src: string) =>
  src.split('/').pop()!.replace('.ogg', '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

export function useMusic(tracks: string[], playing: boolean) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playlist] = useState(() => shuffle(tracks))
  const [index, setIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const { music, volume, musicon } = useSettings().values as { music: number; volume: number; musicon: boolean }
  const on = playing && musicon
  const target = on ? MAX * (music / 100) * (volume / 100) : 0

  useEffect(() => {
    const el = new Audio()
    el.volume = 0
    audio.current = el
    return () => el.pause()
  }, [])

  useEffect(() => {
    const el = audio.current
    if (!el || !started) return
    el.src = playlist[index]
    el.onended = () => setIndex(i => (i + 1) % playlist.length)
  }, [index, started, playlist])

  useEffect(() => {
    const el = audio.current
    if (el && started && on) el.play().catch(() => {})
  }, [index, started, on])

  useEffect(() => {
    if (started) return
    const start = () => setStarted(true)
    addEventListener('pointerdown', start, { once: true })
    addEventListener('keydown', start, { once: true })
    return () => {
      removeEventListener('pointerdown', start)
      removeEventListener('keydown', start)
    }
  }, [started])

  useEffect(() => {
    const el = audio.current
    if (!el || !started) return
    const id = setInterval(() => {
      const step = Math.sign(target - el.volume) * Math.min(0.01, Math.abs(target - el.volume))
      el.volume = Math.max(0, Math.min(1, el.volume + step))
      if (Math.abs(target - el.volume) > 0.001) return
      clearInterval(id)
      if (target === 0) el.pause()
    }, 30)
    return () => clearInterval(id)
  }, [started, target])

  return started ? title(playlist[index]) : null
}
