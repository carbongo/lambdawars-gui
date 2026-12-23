import scene from '../../../assets/looks/lookout.jpg'
import { rest } from '../content'
import { Go, Mark, Scene, Status } from '../shared'
import s from './Lookout.module.css'

export function Lookout() {
  return (
    <Scene image={scene}>
      <Mark size={150} className={s.mark} />
      <nav className={s.menu}>
        <Go to="play" className={s.play}>
          Play
        </Go>
        {rest.map(m => (
          <Go key={m.to} to={m.to}>
            {m.label}
          </Go>
        ))}
        <Go>Quit</Go>
      </nav>
      <Status className={s.status} />
    </Scene>
  )
}
