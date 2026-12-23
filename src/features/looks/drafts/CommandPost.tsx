import scene from '../../../assets/looks/post.jpg'
import { rest } from '../content'
import { Go, Scene } from '../shared'
import s from './CommandPost.module.css'

export function CommandPost() {
  return (
    <Scene image={scene}>
      <nav className={s.tube}>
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
      <Go to="mission/sp_radio_tower" className={s.tv}>
        <small>Continue</small>
        Radio Tower
      </Go>
      <Go to="profile" className={s.radio}>
        <small>Friends</small>5 here now
      </Go>
    </Scene>
  )
}
