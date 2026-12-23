import { rebelsVsCombine } from '../../../data/art'
import { play, rest } from '../content'
import { Go, Mark } from '../shared'
import s from './TwoSides.module.css'

export function TwoSides() {
  return (
    <div className={s.root}>
      <Go to="factions" className={s.rebels}>
        <img src={rebelsVsCombine} alt="" />
        <span>Rebels</span>
      </Go>
      <Go to="factions" className={s.combine}>
        <img src={rebelsVsCombine} alt="" />
        <span>Combine</span>
      </Go>
      <div className={s.seam} />
      <Mark size={150} className={s.mark} />
      <Go to={play.to} className={s.play}>
        {play.label}
      </Go>
      <nav className={s.nav}>
        <Go to="mission/sp_radio_tower">Continue</Go>
        {rest.map(m => (
          <Go key={m.to} to={m.to}>
            {m.label}
          </Go>
        ))}
        <Go to="profile">Friends</Go>
        <Go>Quit</Go>
      </nav>
    </div>
  )
}
