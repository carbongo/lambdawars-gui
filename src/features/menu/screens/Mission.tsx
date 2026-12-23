import { Check, Circle, Puzzle } from 'lucide-react'
import { useState } from 'react'
import { difficulties, type Difficulty } from '../../../data/game'
import { communityMission, missionById, missions, type Mission as Story } from '../../../data/missions'
import { cx } from '../../../lib/cx'
import { useWorkshop } from '../../workshop/store'
import { Act, Plain } from '../controls'
import { Head } from '../Head'
import { Choice, Scroll } from '../kit'
import { open, visit } from '../open'
import { modeUnit, scene } from '../pictures'
import { missionUnits } from '../places'
import s from './Mission.module.css'

const feel: Record<Difficulty, string> = {
  easy: 'Relaxed. Enemies hit softer and you start with more.',
  normal: 'The way the mission was made to be played.',
  hard: 'Tough. Enemies are quicker and hit harder.',
}

export function Mission({ arg }: { arg: string }) {
  const { items, added } = useWorkshop()
  const community = items.filter(i => i.kind === 'mission' && added.has(i.id)).map(communityMission)
  const mission = missionById(arg)
  const listed = [...missions, ...community].some(m => m.id === mission.id) ? community : [...community, mission]

  const pick = (m: Story, note: string) => (
    <button key={m.id} type="button" className={cx(m.id === mission.id && s.picked)} onClick={() => visit(`mission/${m.id}`, { replace: true })}>
      <img src={m.image} alt="" />
      <span>
        {m.name} <small>{note}</small>
      </span>
    </button>
  )

  return (
    <>
      <Head title="Campaign" parent="play" />
      <nav className={s.list}>
        <Scroll>
          {missions.map((m, i) => pick(m, m.progress ? `${m.progress.done} of ${m.progress.total} goals done` : `Mission ${i + 1}`))}
          {listed.length > 0 && <h2>Made by players</h2>}
          {listed.map(m => pick(m, `by ${m.author}`))}
        </Scroll>
        <Plain label="Find more missions" icon={Puzzle} className={s.more} onClick={open('workshop/missions')} />
      </nav>
      <Brief key={mission.id} mission={mission} />
    </>
  )
}

function Brief({ mission }: { mission: Story }) {
  const [difficulty, setDifficulty] = useState<Difficulty>(mission.progress?.difficulty ?? 'normal')
  const done = mission.progress?.done ?? 0
  const hero = missionUnits[mission.id]
  const start = open(`loading/mission-${mission.id}`)
  return (
    <article className={s.brief}>
      <img src={scene(`wide-${mission.id}`) ?? mission.image} alt="" className={s.scene} />
      {hero && <img src={modeUnit(hero)} alt="" className={s.unit} />}
      <div className={s.text}>
        <small>
          {mission.author ? `Made by ${mission.author}` : `Mission ${missions.indexOf(mission) + 1}`} · about {mission.minutes} min
        </small>
        <h2>{mission.name}</h2>
        {mission.story.map(line => (
          <p key={line}>{line}</p>
        ))}
        <ul>
          {mission.goals.map((g, i) => (
            <li key={g} className={cx(i < done && s.done)}>
              {i < done ? <Check size={26} aria-label="Done" /> : <Circle size={26} aria-hidden />} {g}
            </li>
          ))}
        </ul>
      </div>
      <div className={s.start}>
        <div className={s.hard}>
          <Choice options={difficulties.map(d => ({ id: d.id, label: d.name }))} value={difficulty} onChange={d => setDifficulty(d as Difficulty)} />
          <p>{feel[difficulty]}</p>
        </div>
        {mission.progress && <Plain label="Start over" onClick={start} />}
        <Act label={mission.progress ? 'Continue' : 'Start mission'} note={mission.progress && `${done} of ${mission.goals.length} goals done`} onClick={start} />
      </div>
    </article>
  )
}
