import { useEffect, useRef, useState } from 'react'

const VOLUME = 0.35

const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5)
const title = (src: string) =>
  src.split('/').pop()!.replace('.ogg', '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

export function useMusic(tracks: string[]) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playlist] = useState(() => shuffle(tracks))
  const [index, setIndex] = useState(0)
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
      el.volume = Math.min(VOLUME, el.volume + 0.01)
      if (el.volume >= VOLUME) clearInterval(id)
    }, 60)
    return () => clearInterval(id)
  }, [started])

  return started ? title(playlist[index]) : null
}
