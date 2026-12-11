import { Check, Circle, Clock, Puzzle } from 'lucide-react'
import { useState } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { Button } from '../../components/ui/Button'
import { Segmented } from '../../components/ui/Segmented'
import { difficulties, type Difficulty } from '../../data/game'
import { missionById, missions } from '../../data/missions'
import { cx } from '../../lib/cx'
import styles from './MissionScreen.module.css'

const feel: Record<Difficulty, string> = {
  easy: 'Relaxed. Enemies hit softer and you start with more.',
  normal: 'The way the mission was made to be played.',
  hard: 'Tough. Enemies are quicker and hit harder.',
}

type MissionScreenProps = { arg: string; onPick: (id: string) => void; onStart: (id: string) => void; onMore: () => void }

export function MissionScreen({ arg, onPick, onStart, onMore }: MissionScreenProps) {
  const mission = missionById(arg)
  const index = missions.indexOf(mission)
  const [difficulty, setDifficulty] = useState<Difficulty>(mission.progress?.difficulty ?? 'normal')
  const progress = mission.progress

  return (
    <section className={styles.mission}>
      <KeyArt images={missions.map(m => m.image)} index={index} />

      <nav className={styles.list}>
        {missions.map((m, i) => (
          <button key={m.id} type="button" className={cx(styles.pick, m === mission && styles.current)} onClick={() => onPick(m.id)}>
            <span className={styles.thumb} style={{ backgroundImage: `url(${m.image})` }} />
            <span>
              <small>Mission {i + 1}</small>
              <b>{m.name}</b>
              {m.progress && <em>In progress</em>}
            </span>
          </button>
        ))}
        <button type="button" className={styles.find} onClick={onMore}>
          <Puzzle size={20} aria-hidden />
          Missions made by players
        </button>
      </nav>

      <article key={mission.id} className={styles.brief}>
        <span className={styles.eyebrow}>Campaign · Mission {index + 1}</span>
        <h1 className={styles.title}>{mission.name}</h1>
        <div className={styles.story}>
          {mission.story.map(p => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <h3 className={styles.label}>Your goals</h3>
        <ul className={styles.goals}>
          {mission.goals.map((g, i) => {
            const done = progress && i < progress.done
            return (
              <li key={g} className={cx(done && styles.done)}>
                {done ? <Check size={18} aria-hidden /> : <Circle size={18} aria-hidden />}
                {g}
              </li>
            )
          })}
        </ul>

        <h3 className={styles.label}>Difficulty</h3>
        <div className={styles.difficulty}>
          <Segmented options={difficulties.map(d => ({ id: d.id, label: d.name }))} value={difficulty} onChange={setDifficulty} />
          <p>{feel[difficulty]}</p>
        </div>

        <div className={styles.actions}>
          {progress ? (
            <>
              <Button variant="cta" label="Continue" onClick={() => onStart(mission.id)} />
              <Button variant="outline" label="Start over" onClick={() => onStart(mission.id)} />
            </>
          ) : (
            <Button variant="cta" label="Start mission" onClick={() => onStart(mission.id)} />
          )}
          <span className={styles.time}>
            <Clock size={18} aria-hidden /> About {mission.minutes} min
          </span>
        </div>
      </article>
    </section>
  )
}
