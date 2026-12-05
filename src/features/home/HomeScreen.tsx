import { useState, type CSSProperties } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { ArtCard } from '../../components/ui/ArtCard'
import { Button } from '../../components/ui/Button'
import type { Spotlight } from '../../data/types'
import type { Route } from '../../hooks/useHashRoute'
import { cx } from '../../lib/cx'
import styles from './HomeScreen.module.css'

const INTERVAL = 9000

type HomeScreenProps = { spotlights: Spotlight[]; onNavigate: (to: Route) => void }

export function HomeScreen({ spotlights, onNavigate }: HomeScreenProps) {
  const [paused, setPaused] = useState(false)
  const [index, setIndex] = useState(0)
  const spot = spotlights[index]

  return (
    <section className={styles.home}>
      <KeyArt images={spotlights.map(s => s.image)} index={index} />

      <div key={spot.id} className={styles.copy}>
        <span className={styles.tag}>{spot.tag}</span>
        <h1 className={styles.title}>{spot.title}</h1>
        <p className={styles.summary}>{spot.summary}</p>
        <div className={styles.actions}>
          {spot.actions.map(a => (
            <Button key={a.label} variant={a.primary ? 'cta' : 'outline'} label={a.label} onClick={a.to && (() => onNavigate(a.to!))} />
          ))}
        </div>
      </div>

      <div className={styles.tiles} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
        {spotlights.map((s, i) => (
          <ArtCard key={s.id} layout="tile" image={s.thumb ?? s.image} title={s.tile} selected={i === index} onClick={() => setIndex(i)}>
            {i === index && (
              <span
                key={index}
                className={cx(styles.progress, paused && styles.paused)}
                style={{ '--rotate': `${INTERVAL}ms` } as CSSProperties}
                onAnimationEnd={() => setIndex((index + 1) % spotlights.length)}
              />
            )}
          </ArtCard>
        ))}
      </div>
    </section>
  )
}
