import { Mic } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../../components/ui/Button'
import styles from './MicTest.module.css'

const BARS = 18

export function MicTest({ disabled }: { disabled?: boolean }) {
  const [on, setOn] = useState(false)
  const [level, setLevel] = useState(0)

  useEffect(() => {
    if (!on) return
    let t = 0
    const id = setInterval(() => {
      t += 1
      const speaking = Math.sin(t / 3) > -0.2
      setLevel(speaking ? 0.35 + Math.random() * 0.6 : Math.random() * 0.12)
    }, 90)
    const stop = setTimeout(() => setOn(false), 8000)
    return () => (clearInterval(id), clearTimeout(stop))
  }, [on])

  return (
    <div className={styles.test}>
      <Button variant="outline" icon={Mic} label={on ? 'Stop' : 'Test'} disabled={disabled} small className={styles.button} onClick={() => setOn(!on)} />
      <span className={styles.meter} aria-hidden>
        {Array.from({ length: BARS }, (_, i) => (
          <span key={i} className={styles.bar} data-lit={on && i / BARS < level || undefined} data-loud={i / BARS > 0.75 || undefined} />
        ))}
      </span>
    </div>
  )
}
