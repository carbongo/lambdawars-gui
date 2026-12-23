import { rebelsVsCombine } from '../../../data/art'
import { headline, play, rest } from '../content'
import { Go } from '../shared'
import s from './CombineTerminal.module.css'

const Emblem = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
    <path d="M50 5 89 27.5v45L50 95 11 72.5v-45z" fill="none" stroke="currentColor" strokeWidth="5" />
    <path d="M44 24h12v52H44zM28 42l12 8-12 8zM72 42l-12 8 12 8z" fill="currentColor" />
  </svg>
)

export function CombineTerminal() {
  return (
    <div className={s.root}>
      <img src={rebelsVsCombine} alt="" className={s.art} />
      <div className={s.lines} />
      <div className={s.head}>
        <Emblem size={76} />
        <h1>Lambda Wars</h1>
      </div>
      <nav className={s.menu}>
        <Go to={play.to} className={s.play}>
          {play.label}
          <small>23 games open</small>
        </Go>
        {rest.map(m => (
          <Go key={m.to} to={m.to} className={s.item}>
            {m.label}
          </Go>
        ))}
        <Go className={s.item}>Quit</Go>
      </nav>
      <aside className={s.info}>
        <Go to="mission/sp_radio_tower">
          <small>Continue</small>Radio Tower
          <i>
            <b style={{ width: '66%' }} />
          </i>
        </Go>
        <Go to="events">
          <small>News</small>{headline}
        </Go>
        <Go to="profile">
          <small>Friends</small>5 here now
        </Go>
      </aside>
    </div>
  )
}
