import { useEffect, useRef } from 'react'
import poster from '../../assets/video/menu.jpg'
import video from '../../assets/video/menu.webm'
import { cx } from '../../lib/cx'
import s from './Backdrop.module.css'

const calm = matchMedia('(prefers-reduced-motion: reduce)')

export function Backdrop({ dim, playing }: { dim: boolean; playing?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (playing && !calm.matches) el.play().catch(() => {})
    else el.pause()
  }, [playing])

  return (
    <div className={cx(s.backdrop, dim && s.dim)} aria-hidden>
      {playing === undefined ? <img src={poster} alt="" className={s.picture} /> : <video ref={ref} className={s.picture} src={video} poster={poster} muted loop playsInline />}
      <div className={s.shade} />
    </div>
  )
}
