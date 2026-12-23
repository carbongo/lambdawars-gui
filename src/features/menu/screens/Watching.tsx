import { Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useEffectEvent, useState } from 'react'
import * as art from '../../../data/art'
import { recordingById } from '../../../data/recordings'
import { Slide, Switch } from '../controls'
import { Head } from '../Head'
import { Choice, Drop } from '../kit'
import { backTo } from '../open'
import s from './Watching.module.css'

const TICK = 250
const speeds = ['1', '2', '4', '8']
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
const leave = backTo('watch')

/** A recorded match: the controls the game's own replay system has. */
export function Watching({ id }: { id: string }) {
  const [match] = useState(() => recordingById(id))
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState('1')
  const [view, setView] = useState<string>()
  const [fog, setFog] = useState(true)
  const length = match.minutes * 60
  const over = at >= length
  const running = playing && !over
  const toggle = () => (over ? (setAt(0), setPlaying(true)) : setPlaying(!playing))

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setAt(t => Math.min(length, t + (TICK / 1000) * Number(speed))), TICK)
    return () => clearInterval(timer)
  }, [running, speed, length])

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === 'Escape') leave()
    if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault()
      toggle()
    }
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e)
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [])

  return (
    <section className={s.watching}>
      <img src={art.battleSquare} alt="" />
      <div className={s.exit}>
        <Head title="" onLeave={leave} />
      </div>
      <footer>
        <button type="button" className={s.play} aria-label={over ? 'Watch again' : running ? 'Pause' : 'Play'} onClick={toggle}>
          {over ? <RotateCcw size={34} /> : running ? <Pause size={34} /> : <Play size={34} />}
        </button>
        <div className={s.time}>
          <Slide label="Time" value={at} min={0} max={length} step={1} format={v => `${clock(v)} / ${clock(length)}`} onChange={setAt} />
        </div>
        <div className={s.speed} aria-label="Speed">
          <Choice options={speeds.map(x => ({ id: x, label: `${x}×` }))} value={speed} onChange={setSpeed} />
        </div>
        <div className={s.view}>
          <Drop label="Camera" value={view ?? 'Free camera'}>
            <button type="button" onClick={() => setView(undefined)}>
              Free camera
            </button>
            {match.players.map(x => (
              <button key={x.name} type="button" onClick={() => setView(x.name)}>
                {x.name}
              </button>
            ))}
          </Drop>
        </div>
        <Switch label="Fog of war" on={fog} onChange={setFog} />
      </footer>
    </section>
  )
}
