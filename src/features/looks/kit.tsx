import type { CSSProperties, ReactNode } from 'react'
import bolt from '../../assets/looks/bolt.png'
import { face } from '../../components/ui/logoShapes'
import { player } from '../../data/mock'
import { Avatar } from '../../components/ui/Avatar'
import { cx } from '../../lib/cx'
import { open } from './open'
import s from './kit.module.css'

type Box = { x: number; y: number; w: number; h: number }
const place = ({ x, y, w, h }: Box) => ({ left: x, top: y, width: w, height: h, '--x': `${-x}px`, '--y': `${-y}px` }) as CSSProperties

const corners = [{ top: 12, left: 12 }, { top: 12, right: 12 }, { bottom: 12, left: 12 }, { bottom: 12, right: 12 }]

/** A steel plate of any size: it shows the part of a lit steel surface that lies behind it. */
export function Plate({ x, y, w, h, className, neon, bolts, children }: Box & { className?: string; neon?: boolean; bolts?: boolean; children?: ReactNode }) {
  return (
    <section className={cx(s.plate, className)} style={place({ x, y, w, h })}>
      {neon && <Neon />}
      {bolts && corners.map((at, i) => <img key={i} src={bolt} alt="" className={s.bolt} style={{ ...at, rotate: `${i * 73}deg` }} />)}
      {children}
    </section>
  )
}

export const Neon = ({ flat }: { flat?: boolean }) => <i className={cx(s.neon, flat && s.flat)} aria-hidden />

type PressProps = { onClick?: () => void; className?: string; disabled?: boolean; label?: string; children?: ReactNode }

export function Enamel({ className, label, ...props }: PressProps) {
  return <button type="button" aria-label={label} className={cx(s.enamel, className)} {...props} />
}

export function Press({ className, label, ...props }: PressProps) {
  return <button type="button" aria-label={label} className={cx(s.press, className)} {...props} />
}

export function Choice({ options, value, onChange }: { options: { id: string; label: string }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div className={s.choice}>
      {options.map(o => (
        <button key={o.id} type="button" className={cx(o.id === value && s.chosen)} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="20 0 670 600" role="img" aria-label="Lambda Wars">
      <path d={face} fill="currentColor" />
    </svg>
  )
}

export function Scene({ image, children }: { image: string; children: ReactNode }) {
  return (
    <div className={s.scene}>
      <img src={image} alt="" className={s.wall} />
      {children}
    </div>
  )
}

export function Rail() {
  return (
    <Plate x={-20} y={-20} w={1960} h={96} className={s.rail}>
      <button type="button" aria-label="Home" className={s.home} onClick={open('looks/1')}>
        <Mark size={54} />
      </button>
      <button type="button" className={s.here} onClick={open('looks/2')}>
        Play
        <Neon flat />
      </button>
      {[['Factions', 'factions'], ['News', 'events'], ['Workshop', 'workshop'], ['Settings', 'settings']].map(([label, to]) => (
        <button key={to} type="button" onClick={open(to)}>
          {label}
        </button>
      ))}
      <button type="button" className={s.friends} onClick={open('profile')}>
        5 friends here <Avatar name={player.name} src={player.avatar} size={44} />
      </button>
    </Plate>
  )
}
