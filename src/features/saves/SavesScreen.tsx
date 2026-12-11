import { KeyArt } from '../../components/layout/KeyArt'
import * as art from '../../data/art'
import { saves } from '../../data/saves'
import { SaveCards } from './SaveCards'
import styles from './SavesScreen.module.css'

export function SavesScreen({ onLoad }: { onLoad: (start: string) => void }) {
  return (
    <section className={styles.saves}>
      <KeyArt images={[art.missionRadioTower]} index={0} blurred />
      <h1 className={styles.heading}>Saved games</h1>
      <p className={styles.sub}>Pick up right where you left off.</p>
      <SaveCards saves={saves} onPick={s => onLoad(s.start)} />
    </section>
  )
}
