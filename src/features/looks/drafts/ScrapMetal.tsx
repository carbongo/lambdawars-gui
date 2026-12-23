import { missionRadioTower, rebelsVsCombine } from '../../../data/art'
import { play, rest } from '../content'
import { Go, Lambda, Mark } from '../shared'
import s from './ScrapMetal.module.css'

const Rivets = () => (
  <>
    <i className={s.rivet} />
    <i className={s.rivet} />
    <i className={s.rivet} />
    <i className={s.rivet} />
  </>
)

export function ScrapMetal() {
  return (
    <div className={s.root}>
      <aside className={s.side}>
        <div className={s.brand}>
          <Mark size={120} />
          <span>
            Lambda
            <br />
            Wars
          </span>
        </div>
        <Go to={play.to} className={s.play}>
          <Rivets />
          {play.label}
        </Go>
        {rest.map(m => (
          <Go key={m.to} to={m.to} className={s.plate}>
            <Rivets />
            {m.label}
          </Go>
        ))}
        <Go className={s.quit}>Quit</Go>
      </aside>

      <div className={s.window}>
        <Rivets />
        <img src={rebelsVsCombine} alt="" />
        <Lambda size={150} className={s.spray} />
      </div>

      <Go to="mission/sp_radio_tower" className={s.resume}>
        <Rivets />
        <img src={missionRadioTower} alt="" />
        <span>
          <small>Carry on</small>
          Radio Tower
        </span>
      </Go>
      <Go to="profile" className={s.friends}>
        <Rivets />
        <b>5</b>
        <span>
          <small>Friends</small>
          here now
        </span>
      </Go>
      <div className={s.hazard} />
    </div>
  )
}
