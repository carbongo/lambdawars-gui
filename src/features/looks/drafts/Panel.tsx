import scene from '../../../assets/looks/panel.jpg'
import lit from '../../../assets/looks/panel-lit.jpg'
import { rest } from '../content'
import { Go, Scene } from '../shared'
import s from './Panel.module.css'

export function Panel() {
  return (
    <Scene image={scene}>
      <Go to="play" label="Play" className={s.play} />
      {rest.map((m, i) => (
        <Go key={m.to} to={m.to} label={m.label} className={s.button} style={{ top: 500 + i * 108, backgroundImage: `url(${lit})`, backgroundPosition: `-120px -${500 + i * 108}px` }} />
      ))}
      <Go to="lobby/host-annihilation@hlw_waste" className={s.feed}>
        <small>Play again</small>
        Waste, 2v2
      </Go>
      <Go label="Quit" className={s.quit} />
    </Scene>
  )
}
