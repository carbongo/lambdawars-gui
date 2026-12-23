import scene from '../../../assets/looks/emblem.jpg'
import { rest } from '../content'
import { Go, Scene, Status } from '../shared'
import s from './Emblem.module.css'

export function Emblem() {
  return (
    <Scene image={scene}>
      <nav className={s.menu}>
        <Go to="play" className={s.play}>
          Play
        </Go>
        {rest.map(({ label, to, icon: Icon }) => (
          <Go key={to} to={to}>
            <Icon size={28} aria-hidden /> {label}
          </Go>
        ))}
      </nav>
      <Status className={s.status} />
      <Go className={s.quit}>Quit</Go>
    </Scene>
  )
}
