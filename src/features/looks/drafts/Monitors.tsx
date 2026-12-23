import { hunters, missionRadioTower, overrun, rebelBase, rebelsVsCombine } from '../../../data/art'
import { cx } from '../../../lib/cx'
import { Go, Mark } from '../shared'
import s from './Monitors.module.css'

const screens = [
  { label: 'Continue', to: 'mission/sp_radio_tower', image: missionRadioTower, at: s.a },
  { label: 'Factions', to: 'factions', image: rebelBase, at: s.b },
  { label: 'News', to: 'events', image: hunters, at: s.c },
  { label: 'Workshop', to: 'workshop', image: overrun, at: s.d },
]

export function Monitors() {
  return (
    <div className={s.root}>
      <svg className={s.cables} viewBox="0 0 1920 1080" aria-hidden>
        <path d="M300 0c10 160-120 190-60 420M560 480c60 90 40 220-20 300M1380 300c70 60 40 160 90 250M1700 0c-30 140 60 200 20 420M960 860c-10 90 60 120 40 220M420 1000c120 60 300-40 380 80" />
        <path className={s.thin} d="M340 0c30 200-80 220-40 400M1420 0c20 80-60 60-40 140M1500 960c-80 80-240 0-300 120" />
      </svg>
      <Go to="play" className={cx(s.set, s.main)}>
        <span className={s.glass}>
          <img src={rebelsVsCombine} alt="" />
          <span className={s.playText}>
            <Mark size={130} />
            Play
          </span>
        </span>
        <span className={s.knobs}>
          <i />
          <i />
          <em />
        </span>
      </Go>
      {screens.map(x => (
        <Go key={x.label} to={x.to} className={cx(s.set, x.at)}>
          <span className={s.glass}>
            <img src={x.image} alt="" />
          </span>
          <span className={s.tape}>{x.label}</span>
        </Go>
      ))}
      <div className={s.panel}>
        <Go to="profile">
          <i className={s.on} />5 friends
        </Go>
        <Go to="settings">
          <i />
          Settings
        </Go>
        <Go>
          <i className={s.red} />
          Quit
        </Go>
      </div>
    </div>
  )
}
