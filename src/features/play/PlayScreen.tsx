import { useState } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { ArtCard } from '../../components/ui/ArtCard'
import { categories } from './categories'
import styles from './PlayScreen.module.css'

export function PlayScreen() {
  const [index, setIndex] = useState(0)
  const { label, icon: IconSvg, modes, id } = categories[index]

  return (
    <section className={styles.play}>
      <KeyArt images={categories.map(c => c.image)} index={index} blurred />

      <nav className={styles.categories}>
        {categories.map((c, i) => (
          <ArtCard key={c.id} layout="tab" image={c.image} icon={c.icon} title={c.label} selected={i === index} onClick={() => setIndex(i)} />
        ))}
      </nav>

      <header key={`${id}-head`} className={styles.heading}>
        <h1 className={styles.title}>
          <IconSvg size={44} aria-hidden />
          {label}
        </h1>
        <p className={styles.subtitle}>Select a game mode</p>
      </header>

      <div key={id} className={styles.grid}>
        {modes.map((m, i) => (
          <ArtCard key={m.id} layout="card" featured={i === 0} image={m.image} eyebrow={m.eyebrow} title={m.title} summary={m.summary} />
        ))}
      </div>
    </section>
  )
}
