import { useEffect, useRef, useState } from 'react'

const VOLUME = 0.35
const KEY = 'lw-muted'

const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5)
const title = (src: string) =>
  src.split('/').pop()!.replace('.ogg', '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

export function useMusic(tracks: string[]) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playlist] = useState(() => shuffle(tracks))
  const [index, setIndex] = useState(0)
  const [muted, setMuted] = useState(() => localStorage.getItem(KEY) === '1')
  const [started, setStarted] = useState(false)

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
    el.play().catch(() => {})
  }, [index, started, playlist])

  useEffect(() => {
    const el = audio.current
    if (!el || !started) return
    localStorage.setItem(KEY, muted ? '1' : '0')
    const target = muted ? 0 : VOLUME
    const id = setInterval(() => {
      const step = (target - el.volume) * 0.08
      el.volume = Math.abs(step) < 0.002 ? target : el.volume + step
      if (el.volume === target) clearInterval(id)
    }, 50)
    return () => clearInterval(id)
  }, [muted, started])

  return {
    track: started ? title(playlist[index]) : null,
    muted,
    start: () => setStarted(true),
    toggle: () => setMuted(m => !m),
  }
}
