import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import s from './Frame.module.css'

const CONTENT = 1728

/** Screens are drawn for 1920 × 1080; taller ones get more height, wider ones only more background. */
const fitted = (width: number, height: number) => {
  const scale = Math.min(width / 1920, height / 1080)
  const [w, h] = [width / scale, height / scale]
  return {
    width: w,
    height: h,
    transform: `scale(${scale})`,
    '--w': `${CONTENT}px`,
    '--x': `${(w - CONTENT) / 2}px`,
    '--taller': h / 1080 - 1,
  } as CSSProperties
}

export function Frame({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLElement>(null)
  const [fit, setFit] = useState<CSSProperties>()
  useEffect(() => {
    const observer = new ResizeObserver(([e]) => setFit(fitted(e.contentRect.width, e.contentRect.height)))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <main ref={frame} className={s.frame}>
      <div className={s.stage} style={fit}>
        {children}
      </div>
    </main>
  )
}
