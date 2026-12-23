import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { visit } from './open'
import { find, looks, pathOf } from './screens'
import { Shell } from './Shell'
import styles from './LooksScreen.module.css'
import './fonts'

const MARGIN = 96
const WIDEST = 2330
const isTyping = (el: EventTarget | null) => el instanceof Element && el !== document.body

export function LooksScreen({ arg, playing, track }: { arg: string; playing: boolean; track?: string }) {
  const look = find(arg)?.look
  const index = look ? looks.indexOf(look) : -1
  const step = (by: number) => visit(pathOf(looks[(index + by + looks.length) % looks.length]), { replace: true })

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (index < 0 || isTyping(e.target) || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
    e.preventDefault()
    e.stopImmediatePropagation()
    step(e.key === 'ArrowLeft' ? -1 : 1)
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e)
    addEventListener('keydown', listen, true)
    return () => removeEventListener('keydown', listen, true)
  }, [])

  if (!look)
    return (
      <section className={styles.gallery}>
        {looks.map((l, i) => (
          <button key={l.route} type="button" className={styles.card} onClick={() => visit(pathOf(l))}>
            <Frame still>
              <Shell path={pathOf(l)} />
            </Frame>
            <span className={styles.caption}>
              <b>{i + 1}</b>
              <span>
                <strong>{l.name}</strong>
                {l.idea}
              </span>
            </span>
          </button>
        ))}
      </section>
    )

  return (
    <section className={styles.single}>
      <header className={styles.bar}>
        <button type="button" onClick={() => location.replace('#/looks')}>
          <LayoutGrid size={18} aria-hidden /> All looks
        </button>
        <span className={styles.current}>
          <button type="button" aria-label="Previous look" onClick={() => step(-1)}>
            <ChevronLeft size={22} />
          </button>
          <b>
            {index + 1}. {look.name}
          </b>
          <button type="button" aria-label="Next look" onClick={() => step(1)}>
            <ChevronRight size={22} />
          </button>
        </span>
        <span className={styles.idea}>{look.idea}</span>
      </header>
      <Frame>
        <Shell path={arg} playing={playing} track={track} />
      </Frame>
    </section>
  )
}

/** Screens are drawn for 1920 × 1080; other shapes get more width or height, never less. */
const fitted = (width: number, height: number) => {
  const scale = Math.min(width / 1920, height / 1080)
  const [w, h] = [width / scale, height / scale]
  const content = Math.min(w - 2 * MARGIN, WIDEST)
  return {
    width: w,
    height: h,
    transform: `scale(${scale})`,
    '--w': `${content}px`,
    '--x': `${(w - content) / 2}px`,
    '--taller': h / 1080 - 1,
  } as CSSProperties
}

function Frame({ still, children }: { still?: boolean; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState<CSSProperties>()
  useEffect(() => {
    const observer = new ResizeObserver(([e]) => setFit(fitted(e.contentRect.width, e.contentRect.height)))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={frame} className={styles.frame} inert={still}>
      <div className={styles.stage} style={fit}>
        {children}
      </div>
    </div>
  )
}
