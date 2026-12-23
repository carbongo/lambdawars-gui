import type { ReactNode } from 'react'
import { face } from '../../components/ui/logoShapes'
import { Avatar } from '../../components/ui/Avatar'
import { battleField } from '../../data/art'
import { player } from '../../data/mock'
import { cx } from '../../lib/cx'
import { open } from './open'
import s from './kit.module.css'

export function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="20 0 670 600" role="img" aria-label="Lambda Wars">
      <path d={face} fill="currentColor" />
    </svg>
  )
}

export function Scene({ dim, children }: { dim?: boolean; children: ReactNode }) {
  return (
    <div className={cx(s.scene, dim && s.dim)}>
      <img src={battleField} alt="" className={s.battle} />
      {!dim && <Fire />}
      {children}
    </div>
  )
}

function Fire() {
  return (
    <div className={s.fire} aria-hidden>
      <i className={s.glow} />
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} className={s.spark} style={{ left: 60 + ((i * 97) % 300), animationDelay: `${-i * 0.53}s`, animationDuration: `${3.4 + (i % 5) * 0.7}s` }} />
      ))}
    </div>
  )
}

const tabs = [
  { label: 'Factions', to: 'factions' },
  { label: 'News', to: 'events' },
  { label: 'Workshop', to: 'workshop' },
  { label: 'Settings', to: 'settings' },
]

export function Nav() {
  return (
    <header className={s.nav}>
      <button type="button" aria-label="Home" className={s.home} onClick={open('looks/1')}>
        <Mark size={52} />
      </button>
      <button type="button" className={s.here} onClick={open('looks/2')}>
        Play
      </button>
      {tabs.map(t => (
        <button key={t.to} type="button" onClick={open(t.to)}>
          {t.label}
        </button>
      ))}
      <Friends />
    </header>
  )
}

export function Friends() {
  return (
    <button type="button" className={s.friends} onClick={open('profile')}>
      5 friends playing <Avatar name={player.name} src={player.avatar} size={44} />
    </button>
  )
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
