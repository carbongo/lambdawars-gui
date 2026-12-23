import scene from '../../../assets/looks/terminal.jpg'
import { rest } from '../content'
import { Go, Mark, Scene, Status } from '../shared'
import s from './Terminal.module.css'

export function Terminal() {
  return (
    <Scene image={scene}>
      <div className={s.head}>
        <Mark size={78} /> Lambda Wars
      </div>
      <nav className={s.menu}>
        <Go to="play" className={s.play}>
          Play <small>23 games open</small>
        </Go>
        {rest.map(m => (
          <Go key={m.to} to={m.to}>
            {m.label}
          </Go>
        ))}
        <Go className={s.quit}>Quit</Go>
      </nav>
      <Status className={s.status} />
    </Scene>
  )
}
