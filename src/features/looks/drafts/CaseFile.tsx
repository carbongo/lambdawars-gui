import village from '../../../assets/maps/hlw_village.jpg'
import { combineBase, missionRadioTower, rebelsVsCombine } from '../../../data/art'
import { headline, play, rest } from '../content'
import { Go, Lambda } from '../shared'
import s from './CaseFile.module.css'

export function CaseFile() {
  return (
    <div className={s.root}>
      <img src={village} alt="" className={s.map} />
      <div className={s.folder}>
        <nav className={s.tabs}>
          {rest.map(m => (
            <Go key={m.to} to={m.to}>
              {m.label}
            </Go>
          ))}
          <Go>Quit</Go>
        </nav>
      </div>
      <div className={s.sheet}>
        <Lambda size={92} className={s.lambda} />
        <h1>Lambda Wars</h1>
        <p>Two sides. One city. Pick yours and take the field.</p>
        <Go to={play.to} className={s.play}>
          {play.label}
        </Go>
        <p className={s.line}>
          <span>Playing now</span>
          <b>1,284</b>
        </p>
        <p className={s.line}>
          <span>Friends here</span>
          <b>5</b>
        </p>
        <p className={s.line}>
          <span>Games open</span>
          <b>23</b>
        </p>
      </div>
      <Go to="factions" className={s.photoBig}>
        <img src={rebelsVsCombine} alt="" />
        Rebels and Combine
      </Go>
      <Go to="mission/sp_radio_tower" className={s.photoA}>
        <img src={missionRadioTower} alt="" />
        Continue: Radio Tower
      </Go>
      <Go to="events" className={s.photoB}>
        <img src={combineBase} alt="" />
        News: {headline}
      </Go>
    </div>
  )
}
