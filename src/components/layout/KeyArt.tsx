import { useEffect, useRef, useState } from 'react'
import { gradeArt } from '../../lib/gradeArt'
import { usePointerParallax } from '../../hooks/usePointerParallax'
import { cx } from '../../lib/cx'
import { Fx } from './Fx'
import styles from './KeyArt.module.css'

type KeyArtProps = { images: string[]; index: number; blurred?: boolean }

export function KeyArt({ images, index, blurred = false }: KeyArtProps) {
  const layer = useRef<HTMLDivElement>(null)
  const src = images[index]
  const [shown, setShown] = useState([src])
  if (shown.at(-1) !== src) setShown([...shown.filter(s => s !== src).slice(-1), src])
  usePointerParallax(layer, !blurred)

  return (
    <div className={cx(styles.art, blurred && styles.blurred)} aria-hidden>
      <div ref={layer} className={styles.layer}>
        {shown.map(s => (
          <Slide key={s} src={s} blurred={blurred} active={s === src} />
        ))}
      </div>
      <div className={styles.grade} />
      <Fx cut={index} embers={!blurred} />
    </div>
  )
}

function Slide({ src, blurred, active }: { src: string; blurred: boolean; active: boolean }) {
  const [graded, setGraded] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    gradeArt(src, blurred).then(url => live && setGraded(url))
    return () => {
      live = false
    }
  }, [src, blurred])

  return graded && <div className={cx(styles.slide, active && styles.active)} style={{ backgroundImage: `url(${graded})` }} />
}
