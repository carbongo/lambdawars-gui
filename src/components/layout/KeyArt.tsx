import { usePointerParallax } from '../../hooks/usePointerParallax'
import { cx } from '../../lib/cx'
import { Fx } from './Fx'
import styles from './KeyArt.module.css'

type KeyArtProps = { images: string[]; index: number; blurred?: boolean }

export function KeyArt({ images, index, blurred }: KeyArtProps) {
  usePointerParallax()

  return (
    <div className={cx(styles.art, blurred && styles.blurred)} aria-hidden>
      <div className={styles.layer}>
        {[...new Set(images)].map(src => (
          <div
            key={src}
            className={cx(styles.slide, src === images[index] && styles.active)}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
      </div>
      <div className={styles.grade} />
      <Fx cut={index} />
      <div className={styles.texture} />
    </div>
  )
}
