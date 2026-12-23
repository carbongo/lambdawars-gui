import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { Backdrop } from './Backdrop'
import { looks } from './looks'
import { Track } from './track'
import styles from './LooksScreen.module.css'
import './fonts'

const show = (n?: number) => location.replace(n === undefined ? '#/looks' : `#/looks/${n + 1}`)

export function LooksScreen({ arg, playing, track }: { arg: string; playing: boolean; track?: string }) {
  const index = looks[Number(arg) - 1] ? Number(arg) - 1 : -1
  const step = (by: number) => show((index + by + looks.length) % looks.length)

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (index < 0 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
    e.preventDefault()
    e.stopImmediatePropagation()
    step(e.key === 'ArrowLeft' ? -1 : 1)
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e)
    addEventListener('keydown', listen, true)
    return () => removeEventListener('keydown', listen, true)
  }, [])

  if (index < 0)
    return (
      <section className={styles.gallery}>
        {looks.map((l, i) => (
          <button key={l.name} type="button" className={styles.card} onClick={() => (location.hash = `/looks/${i + 1}`)}>
            <Stage Draft={l.Draft} still backdrop={<Backdrop dim={i > 0} />} />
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

  const { name, idea, Draft } = looks[index]
  return (
    <section className={styles.single}>
      <header className={styles.bar}>
        <button type="button" onClick={() => show()}>
          <LayoutGrid size={18} aria-hidden /> All looks
        </button>
        <span className={styles.current}>
          <button type="button" aria-label="Previous look" onClick={() => step(-1)}>
            <ChevronLeft size={22} />
          </button>
          <b>
            {index + 1}. {name}
          </b>
          <button type="button" aria-label="Next look" onClick={() => step(1)}>
            <ChevronRight size={22} />
          </button>
        </span>
        <span className={styles.idea}>{idea}</span>
      </header>
      <Track value={track}>
        <Stage Draft={Draft} backdrop={<Backdrop playing={playing} dim={index > 0} />} />
      </Track>
    </section>
  )
}

function Stage({ Draft, still, backdrop }: { Draft: ComponentType; still?: boolean; backdrop?: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  useEffect(() => {
    const observer = new ResizeObserver(([e]) => setScale(Math.min(e.contentRect.width / 1920, e.contentRect.height / 1080)))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={frame} className={styles.frame} inert={still}>
      <div className={styles.stage} style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        {backdrop}
        <Draft />
      </div>
    </div>
  )
}
