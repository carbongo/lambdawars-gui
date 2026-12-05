import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { rebelsVsCombine } from '../../data/art'
import { cx } from '../../lib/cx'
import { factions, type Faction } from './factions'
import styles from './FactionsScreen.module.css'

export function FactionsScreen({ onPlay }: { onPlay: () => void }) {
  const [focus, setFocus] = useState<Faction['id'] | null>(null)

  return (
    <section className={cx(styles.factions, focus && styles[focus])} style={{ backgroundImage: `url(${rebelsVsCombine})` }}>
      {factions.map(f => (
        <div
          key={f.id}
          className={cx(styles.side, styles[`${f.id}Side`])}
          onPointerEnter={() => setFocus(f.id)}
          onPointerLeave={() => setFocus(null)}
        >
          <div className={styles.content}>
            <span className={styles.tagline}>{f.tagline}</span>
            <h1 className={styles.name}>{f.name}</h1>
            <p className={styles.summary}>{f.summary}</p>
            <ul className={styles.traits}>
              {f.traits.map(({ icon: IconSvg, text }) => (
                <li key={text}>
                  <IconSvg size={18} aria-hidden />
                  {text}
                </li>
              ))}
            </ul>
            <ul className={styles.units}>
              {f.units.map(u => (
                <li key={u}>{u}</li>
              ))}
            </ul>
            <Button variant="cta" label={`Play as ${f.name}`} onClick={onPlay} />
          </div>
        </div>
      ))}
      <div className={styles.seam} aria-hidden />
    </section>
  )
}
