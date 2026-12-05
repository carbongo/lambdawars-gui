import { useState } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { ArtCard } from '../../components/ui/ArtCard'
import { categories } from './categories'
import styles from './PlayScreen.module.css'

export function PlayScreen({ onOpen }: { onOpen: (to: string) => void }) {
  const [index, setIndex] = useState(0)
  const { modes, id } = categories[index]

  return (
    <section className={styles.play}>
      <KeyArt images={categories.map(c => c.image)} index={index} blurred />

      <nav className={styles.categories}>
        {categories.map((c, i) => (
          <ArtCard key={c.id} layout="tab" image={c.image} icon={c.icon} title={c.label} selected={i === index} onClick={() => setIndex(i)} />
        ))}
      </nav>

      <div key={id} className={styles.grid}>
        {modes.map((m, i) => (
          <ArtCard
            key={m.id}
            layout="card"
            featured={i === 0}
            image={m.image}
            eyebrow={m.eyebrow}
            title={m.title}
            summary={m.summary}
            onClick={m.to ? () => onOpen(m.to!) : undefined}
          />
        ))}
      </div>
    </section>
  )
}
