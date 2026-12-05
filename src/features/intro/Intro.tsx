import { useEffect, useState } from 'react'
import { Fx } from '../../components/layout/Fx'
import { Logo } from '../../components/ui/Logo'
import { cx } from '../../lib/cx'
import styles from './Intro.module.css'

export function Intro({ onStart }: { onStart: () => void }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (leaving) return
    const start = () => {
      setLeaving(true)
      onStart()
    }
    addEventListener('keydown', start, { once: true })
    addEventListener('pointerdown', start, { once: true })
    return () => {
      removeEventListener('keydown', start)
      removeEventListener('pointerdown', start)
    }
  }, [leaving, onStart])

  return (
    <div className={cx(styles.intro, leaving && styles.leaving)}>
      <Fx cut={0} />
      <div className={styles.lockup}>
        <Logo size={300} className={styles.logo} />
        <p className={styles.wordmark}>
          L<span className={styles.lambda}>λ</span>mbda Wars
        </p>
        <p className={styles.tagline}>Half-Life universe · Real-time strategy</p>
      </div>
      <p className={styles.prompt}>Press any key</p>
    </div>
  )
}
