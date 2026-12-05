import { usePointerParallax } from '../../hooks/usePointerParallax'
import { useRotation } from '../../hooks/useRotation'
import { cx } from '../../lib/cx'
import styles from './KeyArt.module.css'

export function KeyArt({ images }: { images: string[] }) {
  const [index] = useRotation(images.length, 14000)
  usePointerParallax()

  return (
    <div className={styles.art} aria-hidden>
      <div className={styles.layer}>
        {images.map((src, i) => (
          <div
            key={src}
            className={cx(styles.slide, i === index && styles.active)}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
      </div>
      <div className={styles.grade} />
      <div className={styles.texture} />
    </div>
  )
}
