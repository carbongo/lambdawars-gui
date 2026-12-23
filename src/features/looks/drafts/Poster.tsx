import { rebelsVsCombine } from '../../../data/art'
import { menu } from '../content'
import { Go, Lambda } from '../shared'
import s from './Poster.module.css'

export function Poster() {
  return (
    <div className={s.root}>
      <div className={s.print}>
        <Lambda size={760} className={s.lambda} />
        <div className={s.figure} style={{ backgroundImage: `url(${rebelsVsCombine})` }} />
      </div>
      <h1 className={s.title}>
        Lambda
        <br />
        Wars
      </h1>
      <nav className={s.menu}>
        {menu.map(m => (
          <Go key={m.to} to={m.to}>
            {m.label}
          </Go>
        ))}
      </nav>
      <footer className={s.foot}>
        <Go to="mission/sp_radio_tower">Continue Radio Tower</Go>
        <Go to="profile">5 friends here</Go>
        <Go>Quit</Go>
      </footer>
      <div className={s.paper} />
    </div>
  )
}
