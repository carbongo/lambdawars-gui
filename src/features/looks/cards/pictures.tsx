import type { ReactNode } from 'react'
import type { Mode } from '../../../data/types'
import { cx } from '../../../lib/cx'
import type { Art } from './modes'
import s from './pictures.module.css'

export type Picture = (props: { mode: Mode; art: Art }) => ReactNode

const Unit = ({ art, className, children }: { art: Art; className: string; children: ReactNode }) => (
  <span className={cx(s.picture, className)}>
    {children}
    <img src={art.unit} alt="" className={s.unit} />
  </span>
)

export const Army: Picture = ({ art }) => (
  <Unit art={art} className={s.army}>
    <img src={art.army} alt="" className={s.back} />
  </Unit>
)

export const Battlefield: Picture = ({ mode, art }) => (
  <Unit art={art} className={s.battlefield}>
    <img src={mode.image} alt="" className={s.back} />
    <i className={s.wash} />
  </Unit>
)

export const Emblem: Picture = ({ art }) => {
  const { symbol: Sign } = art
  return (
    <Unit art={art} className={s.emblem}>
      {typeof Sign === 'string' ? <img src={Sign} alt="" className={s.back} /> : <Sign strokeWidth={1.8} className={s.back} aria-hidden />}
    </Unit>
  )
}
